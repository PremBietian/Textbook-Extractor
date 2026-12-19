import type {
  ChatMessage,
  ImportanceLevel,
  MarkValue,
  QuestionGenerationCounts,
  QuizItem,
  StudyQuestion,
} from "../types/study";

export interface HealthResponse {
  ok: boolean;
  aiConfigured: boolean;
  model: string;
}

interface RawGeneratedQuestion {
  questionText: string;
  marks: number;
  importance: string;
  examAnswer: string;
  simpleExplanation: string;
  realLifeExample: string;
  keywords: string[];
  pageReference: string;
}

interface RawQuizItem {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  pageReference: string;
}

function normalizeMarkValue(value: number): MarkValue {
  if (value >= 8) return 10;
  if (value >= 4) return 5;
  return 2;
}

function normalizeImportance(value: string): ImportanceLevel {
  const lower = value.toLowerCase();
  if (lower.includes("high")) return "high";
  if (lower.includes("med")) return "medium";
  return "standard";
}

async function parseErrorMessage(response: Response, fallback: string): Promise<string> {
  try {
    const data = (await response.json()) as { error?: string };
    if (data && typeof data.error === "string" && data.error.trim()) {
      return data.error;
    }
  } catch {
    // Fall back to default message
  }
  return fallback;
}

export async function fetchAiHealth(): Promise<HealthResponse> {
  const response = await fetch("/api/health");
  if (!response.ok) {
    return { ok: false, aiConfigured: false, model: "gemini-helium" };
  }
  return (await response.json()) as HealthResponse;
}

export async function generateQuestionsFromChapter(params: {
  textbookId: string;
  textbookTitle: string;
  chapterId: string;
  chapterTitle: string;
  chapterText: string;
  pageStart: number;
  pageEnd: number;
  counts: QuestionGenerationCounts;
}): Promise<StudyQuestion[]> {
  const response = await fetch("/api/ai/questions", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      textbookTitle: params.textbookTitle,
      chapterTitle: params.chapterTitle,
      chapterText: params.chapterText,
      pageStart: params.pageStart,
      pageEnd: params.pageEnd,
      counts: params.counts,
    }),
  });

  if (!response.ok) {
    const errorMsg = await parseErrorMessage(response, "Unable to generate questions right now.");
    throw new Error(errorMsg);
  }

  const data = (await response.json()) as { questions?: RawGeneratedQuestion[] };
  const rawList = Array.isArray(data.questions) ? data.questions : [];
  if (rawList.length === 0) {
    throw new Error("No questions were returned for this chapter. Try selecting a section with more text.");
  }

  const now = new Date().toISOString();
  return rawList.map((item, idx) => ({
    id: `q-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 7)}`,
    textbookId: params.textbookId,
    chapterId: params.chapterId,
    chapterTitle: params.chapterTitle,
    questionText: String(item.questionText || "").trim(),
    marks: normalizeMarkValue(Number(item.marks)),
    importance: normalizeImportance(String(item.importance || "standard")),
    examAnswer: String(item.examAnswer || "").trim(),
    simpleExplanation: String(item.simpleExplanation || "").trim(),
    realLifeExample: String(item.realLifeExample || "").trim(),
    keywords: Array.isArray(item.keywords)
      ? item.keywords.map((k) => String(k).trim()).filter(Boolean)
      : [],
    pageReference: String(item.pageReference || `p. ${params.pageStart}`).trim(),
    understood: false,
    bookmarked: false,
    createdAt: now,
  }));
}

export async function askAiTutor(params: {
  textbookTitle: string;
  chapterTitle?: string;
  contextText: string;
  messages: ChatMessage[];
}): Promise<string> {
  const response = await fetch("/api/ai/tutor", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      textbookTitle: params.textbookTitle,
      chapterTitle: params.chapterTitle,
      contextText: params.contextText,
      messages: params.messages.map((m) => ({ role: m.role, content: m.content })),
    }),
  });

  if (!response.ok) {
    const errorMsg = await parseErrorMessage(response, "Unable to reach the AI Tutor right now.");
    throw new Error(errorMsg);
  }

  const data = (await response.json()) as { reply?: string };
  if (!data.reply || !data.reply.trim()) {
    throw new Error("The AI Tutor returned an empty response.");
  }
  return data.reply.trim();
}

export async function generateQuizFromChapter(params: {
  textbookTitle: string;
  chapterTitle: string;
  chapterText: string;
  pageStart: number;
  pageEnd: number;
  questionCount: number;
}): Promise<QuizItem[]> {
  const response = await fetch("/api/ai/quiz", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(params),
  });

  if (!response.ok) {
    const errorMsg = await parseErrorMessage(response, "Unable to generate a quiz for this chapter.");
    throw new Error(errorMsg);
  }

  const data = (await response.json()) as { items?: RawQuizItem[] };
  const rawItems = Array.isArray(data.items) ? data.items : [];
  if (rawItems.length === 0) {
    throw new Error("No quiz questions were generated for this section.");
  }

  return rawItems.map((item, idx) => ({
    id: `quiz-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 6)}`,
    question: String(item.question || "").trim(),
    options: Array.isArray(item.options) ? item.options.map((o) => String(o).trim()).slice(0, 4) : [],
    correctIndex: Math.min(3, Math.max(0, Number(item.correctIndex) || 0)),
    explanation: String(item.explanation || "").trim(),
    pageReference: String(item.pageReference || `p. ${params.pageStart}`).trim(),
  }));
}
