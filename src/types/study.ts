export type MarkValue = 2 | 5 | 10;

export type ImportanceLevel = "high" | "medium" | "standard";

export interface TextbookPage {
  pageNumber: number;
  text: string;
  wordCount: number;
}

export interface Chapter {
  id: string;
  number: number;
  title: string;
  pageStart: number;
  pageEnd: number;
  wordCount: number;
  summaryPreview: string;
}

export interface Textbook {
  id: string;
  title: string;
  fileName: string;
  subject: string;
  fileSizeBytes: number;
  pageCount: number;
  wordCount: number;
  uploadedAt: string;
  chapters: Chapter[];
  pages: TextbookPage[];
}

export interface StudyQuestion {
  id: string;
  textbookId: string;
  chapterId: string;
  chapterTitle: string;
  questionText: string;
  marks: MarkValue;
  importance: ImportanceLevel;
  examAnswer: string;
  simpleExplanation: string;
  realLifeExample: string;
  keywords: string[];
  pageReference: string;
  understood: boolean;
  bookmarked: boolean;
  createdAt: string;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  createdAt: string;
}

export interface ChatThread {
  id: string;
  textbookId: string;
  chapterId: string | null;
  messages: ChatMessage[];
  updatedAt: string;
}

export interface QuizItem {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  pageReference: string;
}

export interface QuizAttempt {
  id: string;
  textbookId: string;
  chapterId: string;
  chapterTitle: string;
  totalQuestions: number;
  correctAnswers: number;
  answers: Record<string, number>;
  items: QuizItem[];
  completedAt: string;
}

export interface StudyWorkspaceState {
  studentName: string;
  textbooks: Textbook[];
  questions: StudyQuestion[];
  chatThreads: ChatThread[];
  quizAttempts: QuizAttempt[];
}

export interface QuestionGenerationCounts {
  twoMark: number;
  fiveMark: number;
  tenMark: number;
}
