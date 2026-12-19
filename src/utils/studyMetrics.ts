import type { MarkValue, QuizAttempt, StudyQuestion, Textbook } from "../types/study";

export interface StudySummaryMetrics {
  totalTextbooks: number;
  totalChapters: number;
  totalQuestions: number;
  understoodQuestions: number;
  bookmarkedQuestions: number;
  studyProgressPercent: number;
  totalQuizAttempts: number;
  quizAccuracyPercent: number | null;
  markBreakdown: Record<MarkValue, number>;
}

export function computeStudyMetrics(
  textbooks: Textbook[],
  questions: StudyQuestion[],
  quizAttempts: QuizAttempt[],
): StudySummaryMetrics {
  const totalTextbooks = textbooks.length;
  const totalChapters = textbooks.reduce((sum, tb) => sum + tb.chapters.length, 0);
  const totalQuestions = questions.length;
  const understoodQuestions = questions.filter((q) => q.understood).length;
  const bookmarkedQuestions = questions.filter((q) => q.bookmarked).length;

  const markBreakdown: Record<MarkValue, number> = {
    2: 0,
    5: 0,
    10: 0,
  };

  for (const q of questions) {
    if (q.marks === 2 || q.marks === 5 || q.marks === 10) {
      markBreakdown[q.marks] += 1;
    }
  }

  const totalQuizQuestions = quizAttempts.reduce((sum, a) => sum + a.totalQuestions, 0);
  const totalQuizCorrect = quizAttempts.reduce((sum, a) => sum + a.correctAnswers, 0);
  const quizAccuracyPercent =
    totalQuizQuestions > 0 ? Math.round((totalQuizCorrect / totalQuizQuestions) * 100) : null;

  let studyProgressPercent = 0;
  if (totalQuestions > 0 && quizAccuracyPercent !== null) {
    const masteryRatio = understoodQuestions / totalQuestions;
    studyProgressPercent = Math.round(masteryRatio * 65 + (quizAccuracyPercent / 100) * 35);
  } else if (totalQuestions > 0) {
    studyProgressPercent = Math.round((understoodQuestions / totalQuestions) * 100);
  } else if (quizAccuracyPercent !== null) {
    studyProgressPercent = quizAccuracyPercent;
  }

  return {
    totalTextbooks,
    totalChapters,
    totalQuestions,
    understoodQuestions,
    bookmarkedQuestions,
    studyProgressPercent,
    totalQuizAttempts: quizAttempts.length,
    quizAccuracyPercent,
    markBreakdown,
  };
}

export function calculateQuizScore(
  items: Array<{ id: string; correctIndex: number }>,
  answers: Record<string, number>,
): { correct: number; total: number; percent: number } {
  const total = items.length;
  if (total === 0) return { correct: 0, total: 0, percent: 0 };
  let correct = 0;
  for (const item of items) {
    if (answers[item.id] === item.correctIndex) {
      correct += 1;
    }
  }
  return {
    correct,
    total,
    percent: Math.round((correct / total) * 100),
  };
}

export function formatRelativeDate(isoString: string): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return "Recently";
  return date.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}
