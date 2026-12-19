import "dotenv/config";
import express from "express";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { GoogleGenAI } from "@google/genai";
import { z } from "zod";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === "production";
const GEMINI_MODEL = "gemini-helium";

const app = express();
app.disable("x-powered-by");
app.use(express.json({ limit: "2mb" }));

function getAiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { "User-Agent": "aistudio-build" } },
  });
}

function handleApiError(res: express.Response, err: unknown, fallbackMessage: string) {
  const message = err instanceof Error ? err.message : "";
  if (message.includes("API_KEY_INVALID") || message.includes("PERMISSION_DENIED") || message.includes("403")) {
    return res.status(403).json({
      error: "The configured Gemini API key could not be verified. Please check your key in Settings > Secrets.",
    });
  }
  if (message.includes("RESOURCE_EXHAUSTED") || message.includes("429")) {
    return res.status(429).json({
      error: "Rate limit or quota reached for the Gemini API. Please wait a moment and try again.",
    });
  }
  if (message.includes("NOT_FOUND") || message.includes("404")) {
    return res.status(404).json({
      error: "The requested Gemini model was unavailable. Please try again later.",
    });
  }
  return res.status(502).json({ error: fallbackMessage });
}

const generateQuestionsSchema = z.object({
  textbookTitle: z.string().min(1).max(200),
  chapterTitle: z.string().min(1).max(200),
  chapterText: z.string().min(40).max(24000),
  pageStart: z.number().int().min(1).max(5000),
  pageEnd: z.number().int().min(1).max(5000),
  counts: z.object({
    twoMark: z.number().int().min(0).max(6),
    fiveMark: z.number().int().min(0).max(5),
    tenMark: z.number().int().min(0).max(3),
  }),
});

const tutorSchema = z.object({
  textbookTitle: z.string().min(1).max(200),
  chapterTitle: z.string().max(200).optional(),
  contextText: z.string().min(20).max(24000),
  messages: z
    .array(
      z.object({
        role: z.enum(["user", "assistant"]),
        content: z.string().min(1).max(4000),
      }),
    )
    .min(1)
    .max(20),
});

const quizSchema = z.object({
  textbookTitle: z.string().min(1).max(200),
  chapterTitle: z.string().min(1).max(200),
  chapterText: z.string().min(40).max(24000),
  pageStart: z.number().int().min(1).max(5000),
  pageEnd: z.number().int().min(1).max(5000),
  questionCount: z.number().int().min(3).max(12),
});

app.get("/api/health", (_req, res) => {
  res.json({
    ok: true,
    aiConfigured: Boolean(process.env.GEMINI_API_KEY?.trim()),
    model: GEMINI_MODEL,
  });
});

app.post("/api/ai/questions", async (req, res) => {
  const parsed = generateQuestionsSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: "Invalid question generation request. Provide chapter text and valid counts." });
  }

  const { textbookTitle, chapterTitle, chapterText, pageStart, pageEnd, counts } = parsed.data;
  const totalRequested = counts.twoMark + counts.fiveMark + counts.tenMark;
  if (totalRequested === 0) {
    return res.status(400).json({ error: "Select at least one 2-mark, 5-mark, or 10-mark question to generate." });
  }

  const ai = getAiClient();
  if (!ai) {
    return res.status(503).json({
      error: "AI generation requires a server-side GEMINI_API_KEY. Configure it in Settings > Secrets to generate questions from your textbook.",
    });
  }

  const prompt = [
    `Textbook: ${textbookTitle}`,
    `Chapter: ${chapterTitle} (Pages ${pageStart}-${pageEnd})`,
    `Generate exactly ${counts.twoMark} two-mark (short definition/recall), ${counts.fiveMark} five-mark (conceptual explanation), and ${counts.tenMark} ten-mark (comprehensive analytical) exam questions grounded strictly in the provided chapter excerpt.`,
    `For every question provide:`,
    `- questionText: clear exam question`,
    `- marks: 2, 5, or 10`,
    `- importance: "high" | "medium" | "standard"`,
    `- examAnswer: crisp, structured, exam-ready answer matching the mark weight`,
    `- simpleExplanation: an intuitive "Explain like I'm 10" explanation using plain everyday language`,
    `- realLifeExample: a concrete relatable real-world example`,
    `- keywords: 3 to 6 essential exam keywords or terms`,
    `- pageReference: realistic page reference string within pages ${pageStart}-${pageEnd}, e.g. "p. ${pageStart}" or "pp. ${pageStart}-${pageEnd}"`,
    ``,
    `Chapter excerpt:`,
    chapterText.slice(0, 22000),
  ].join("\n");

  try {
    const interaction = await ai.interactions.create({
      model: GEMINI_MODEL,
      system_instruction:
        "You are StudyMate AI, an academic study coach. Ground every generated question, answer, keyword, and page reference strictly in the supplied textbook excerpt. Do not invent facts outside the excerpt.",
      input: prompt,
      store: false,
      response_format: {
        type: "text",
        mime_type: "application/json",
        schema: {
          type: "array",
          items: {
            type: "object",
            properties: {
              questionText: { type: "string" },
              marks: { type: "integer" },
              importance: { type: "string" },
              examAnswer: { type: "string" },
              simpleExplanation: { type: "string" },
              realLifeExample: { type: "string" },
              keywords: { type: "array", items: { type: "string" } },
              pageReference: { type: "string" },
            },
            required: [
              "questionText",
              "marks",
              "importance",
              "examAnswer",
              "simpleExplanation",
              "realLifeExample",
              "keywords",
              "pageReference",
            ],
          },
        },
      },
    });

    const rawText = interaction.output_text?.trim() || "[]";
    const questions = JSON.parse(rawText);
    return res.json({ questions });
  } catch (err) {
    return handleApiError(res, err, "Failed to generate questions from your textbook excerpt.");
  }
});

app.post("/api/ai/tutor", async (req, res) => {
  const parsed = tutorSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: "Invalid tutor message payload." });
  }

  const ai = getAiClient();
  if (!ai) {
    return res.status(503).json({
      error: "AI Tutor requires a server-side GEMINI_API_KEY. Configure it in Settings > Secrets to chat with your uploaded textbooks.",
    });
  }

  const { textbookTitle, chapterTitle, contextText, messages } = parsed.data;
  const conversationTranscript = messages
    .map((m) => `${m.role === "user" ? "Student" : "Tutor"}: ${m.content}`)
    .join("\n\n");

  const prompt = [
    `Textbook: ${textbookTitle}${chapterTitle ? ` | Active Chapter: ${chapterTitle}` : ""}`,
    `Textbook excerpt with page markers:`,
    contextText.slice(0, 22000),
    ``,
    `Conversation so far:`,
    conversationTranscript,
    ``,
    `Respond to the student's latest question clearly, accurately, and concisely. Always cite relevant textbook page numbers (e.g., p. 12) when found in the excerpt. If the excerpt does not cover the question, state that plainly rather than fabricating details.`,
  ].join("\n");

  try {
    const interaction = await ai.interactions.create({
      model: GEMINI_MODEL,
      system_instruction:
        "You are StudyMate AI Tutor, a clear, patient academic mentor. Base answers on the provided textbook excerpt and cite page numbers wherever possible. Never fabricate page references.",
      input: prompt,
      store: false,
    });

    const reply = interaction.output_text?.trim();
    if (!reply) {
      return res.status(502).json({ error: "The tutor returned an empty response. Please try rephrasing your question." });
    }
    return res.json({ reply });
  } catch (err) {
    return handleApiError(res, err, "The AI Tutor could not process your question right now.");
  }
});

app.post("/api/ai/quiz", async (req, res) => {
  const parsed = quizSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: "Invalid quiz generation request." });
  }

  const ai = getAiClient();
  if (!ai) {
    return res.status(503).json({
      error: "Quiz generation requires a server-side GEMINI_API_KEY. Configure it in Settings > Secrets to generate chapter quizzes.",
    });
  }

  const { textbookTitle, chapterTitle, chapterText, pageStart, pageEnd, questionCount } = parsed.data;

  const prompt = [
    `Textbook: ${textbookTitle}`,
    `Chapter: ${chapterTitle} (Pages ${pageStart}-${pageEnd})`,
    `Create exactly ${questionCount} multiple-choice revision questions grounded strictly in this chapter excerpt.`,
    `Each question must have:`,
    `- question: clear question stem`,
    `- options: exactly 4 distinct answer choices`,
    `- correctIndex: integer 0, 1, 2, or 3`,
    `- explanation: concise explanation referencing the textbook concept`,
    `- pageReference: page marker within ${pageStart}-${pageEnd}, e.g. "p. ${pageStart}"`,
    ``,
    `Chapter excerpt:`,
    chapterText.slice(0, 22000),
  ].join("\n");

  try {
    const interaction = await ai.interactions.create({
      model: GEMINI_MODEL,
      system_instruction:
        "You are StudyMate AI quiz designer. Create unambiguous MCQs grounded solely in the supplied chapter excerpt.",
      input: prompt,
      store: false,
      response_format: {
        type: "text",
        mime_type: "application/json",
        schema: {
          type: "array",
          items: {
            type: "object",
            properties: {
              question: { type: "string" },
              options: { type: "array", items: { type: "string" } },
              correctIndex: { type: "integer" },
              explanation: { type: "string" },
              pageReference: { type: "string" },
            },
            required: ["question", "options", "correctIndex", "explanation", "pageReference"],
          },
        },
      },
    });

    const rawText = interaction.output_text?.trim() || "[]";
    const items = JSON.parse(rawText);
    return res.json({ items });
  } catch (err) {
    return handleApiError(res, err, "Failed to generate quiz questions for this chapter.");
  }
});

async function startServer() {
  if (!IS_PROD) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, "dist");
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get("*", (_req, res) => {
        res.sendFile(path.join(distDir, "index.html"));
      });
    }
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`StudyMate AI listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
