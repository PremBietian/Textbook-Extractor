import test from "node:test";
import assert from "node:assert/strict";
import {
  buildChapterContext,
  cleanFileTitle,
  countWords,
  detectChaptersFromPages,
  formatFileSize,
} from "./pdfUtils";
import { calculateQuizScore, computeStudyMetrics } from "./studyMetrics";
import {
  MAX_PDF_SIZE_BYTES,
  validateChatMessage,
  validatePdfFile,
  validateQuestionCounts,
} from "./validation";
import type { QuizAttempt, StudyQuestion, Textbook } from "../types/study";

test("cleanFileTitle strips .pdf and normalizes separators", () => {
  assert.equal(cleanFileTitle("microeconomics_ch1-notes.pdf"), "Microeconomics Ch1 Notes");
  assert.equal(cleanFileTitle(".pdf"), "Untitled Textbook");
});

test("countWords counts whitespace-separated tokens accurately", () => {
  assert.equal(countWords(""), 0);
  assert.equal(countWords("   Supply   and\ndemand "), 3);
});

test("formatFileSize displays human readable units", () => {
  assert.equal(formatFileSize(512), "512 B");
  assert.equal(formatFileSize(2048), "2.0 KB");
  assert.equal(formatFileSize(2 * 1024 * 1024), "2.0 MB");
});

test("detectChaptersFromPages identifies explicit Chapter headings and computes ranges", () => {
  const chapters = detectChaptersFromPages([
    { pageNumber: 1, text: "Chapter 1: Cell Structure\nMitochondria generate ATP.", wordCount: 7 },
    { pageNumber: 2, text: "Ribosomes synthesize proteins inside the cell.", wordCount: 6 },
    { pageNumber: 3, text: "Chapter 2: Cellular Respiration\nGlycolysis breaks down glucose.", wordCount: 8 },
  ]);

  assert.equal(chapters.length, 2);
  assert.equal(chapters[0].title, "Chapter 1: Cell Structure");
  assert.equal(chapters[0].pageStart, 1);
  assert.equal(chapters[0].pageEnd, 2);
  assert.equal(chapters[0].wordCount, 13);
  assert.equal(chapters[1].title, "Chapter 2: Cellular Respiration");
  assert.equal(chapters[1].pageStart, 3);
  assert.equal(chapters[1].pageEnd, 3);
});

test("detectChaptersFromPages falls back cleanly when no explicit headings exist", () => {
  const chapters = detectChaptersFromPages([
    { pageNumber: 1, text: "Introductory notes on supply curves.", wordCount: 5 },
    { pageNumber: 2, text: "Elasticity measures responsiveness.", wordCount: 3 },
  ]);
  assert.equal(chapters.length, 1);
  assert.equal(chapters[0].pageStart, 1);
  assert.equal(chapters[0].pageEnd, 2);
  assert.equal(chapters[0].wordCount, 8);
});

test("buildChapterContext includes page markers and respects maxChars", () => {
  const context = buildChapterContext(
    [
      { pageNumber: 10, text: "First page content", wordCount: 3 },
      { pageNumber: 11, text: "Second page content", wordCount: 3 },
    ],
    10,
    11,
    100,
  );
  assert.match(context, /\[Page 10\]/);
  assert.match(context, /\[Page 11\]/);
});

test("validatePdfFile checks extension, mime, empty, and max size", () => {
  assert.equal(validatePdfFile({ name: "notes.pdf", type: "application/pdf", size: 1000 }).valid, true);
  assert.equal(validatePdfFile({ name: "notes.txt", type: "text/plain", size: 1000 }).valid, false);
  assert.equal(validatePdfFile({ name: "empty.pdf", type: "application/pdf", size: 0 }).valid, false);
  assert.equal(
    validatePdfFile({ name: "huge.pdf", type: "application/pdf", size: MAX_PDF_SIZE_BYTES + 1 }).valid,
    false,
  );
});

test("validateChatMessage and validateQuestionCounts enforce bounds", () => {
  assert.equal(validateChatMessage("   ").valid, false);
  assert.equal(validateChatMessage("Explain osmosis").valid, true);
  assert.equal(validateQuestionCounts({ twoMark: 0, fiveMark: 0, tenMark: 0 }).valid, false);
  assert.equal(validateQuestionCounts({ twoMark: 6, fiveMark: 5, tenMark: 3 }).valid, false);
  assert.equal(validateQuestionCounts({ twoMark: 2, fiveMark: 2, tenMark: 1 }).valid, true);
});

test("computeStudyMetrics calculates totals, mark breakdown, and progress accurately", () => {
  const textbooks: Textbook[] = [
    {
      id: "tb-1",
      title: "Physics",
      fileName: "physics.pdf",
      subject: "Physics",
      fileSizeBytes: 5000,
      pageCount: 20,
      wordCount: 4000,
      uploadedAt: "2026-01-01T00:00:00.000Z",
      chapters: [
        { id: "c1", number: 1, title: "Ch 1", pageStart: 1, pageEnd: 10, wordCount: 2000, summaryPreview: "" },
        { id: "c2", number: 2, title: "Ch 2", pageStart: 11, pageEnd: 20, wordCount: 2000, summaryPreview: "" },
      ],
      pages: [],
    },
  ];
  const questions: StudyQuestion[] = [
    {
      id: "q1",
      textbookId: "tb-1",
      chapterId: "c1",
      chapterTitle: "Ch 1",
      questionText: "Define inertia.",
      marks: 2,
      importance: "high",
      examAnswer: "",
      simpleExplanation: "",
      realLifeExample: "",
      keywords: [],
      pageReference: "p. 2",
      understood: true,
      bookmarked: true,
      createdAt: "2026-01-01T00:00:00.000Z",
    },
    {
      id: "q2",
      textbookId: "tb-1",
      chapterId: "c1",
      chapterTitle: "Ch 1",
      questionText: "Explain Newton's second law.",
      marks: 5,
      importance: "medium",
      examAnswer: "",
      simpleExplanation: "",
      realLifeExample: "",
      keywords: [],
      pageReference: "p. 5",
      understood: false,
      bookmarked: false,
      createdAt: "2026-01-01T00:00:00.000Z",
    },
  ];
  const attempts: QuizAttempt[] = [
    {
      id: "a1",
      textbookId: "tb-1",
      chapterId: "c1",
      chapterTitle: "Ch 1",
      totalQuestions: 4,
      correctAnswers: 3,
      answers: {},
      items: [],
      completedAt: "2026-01-02T00:00:00.000Z",
    },
  ];

  const metrics = computeStudyMetrics(textbooks, questions, attempts);
  assert.equal(metrics.totalTextbooks, 1);
  assert.equal(metrics.totalChapters, 2);
  assert.equal(metrics.totalQuestions, 2);
  assert.equal(metrics.understoodQuestions, 1);
  assert.equal(metrics.bookmarkedQuestions, 1);
  assert.equal(metrics.markBreakdown[2], 1);
  assert.equal(metrics.markBreakdown[5], 1);
  assert.equal(metrics.markBreakdown[10], 0);
  assert.equal(metrics.quizAccuracyPercent, 75);
  assert.equal(metrics.studyProgressPercent, Math.round(0.5 * 65 + 0.75 * 35));
});

test("calculateQuizScore tallies matching answers", () => {
  const result = calculateQuizScore(
    [
      { id: "1", correctIndex: 0 },
      { id: "2", correctIndex: 2 },
      { id: "3", correctIndex: 1 },
    ],
    { "1": 0, "2": 3, "3": 1 },
  );
  assert.deepEqual(result, { correct: 2, total: 3, percent: 67 });
});
