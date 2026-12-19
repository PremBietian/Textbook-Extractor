import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import type {
  ChatMessage,
  ChatThread,
  QuizAttempt,
  StudyQuestion,
  StudyWorkspaceState,
  Textbook,
} from "../types/study";
import { studyRepository } from "../services/repository";
import { computeStudyMetrics, type StudySummaryMetrics } from "../utils/studyMetrics";

interface StudyContextValue {
  state: StudyWorkspaceState;
  metrics: StudySummaryMetrics;
  addTextbook: (textbook: Textbook) => void;
  deleteTextbook: (textbookId: string) => void;
  addQuestions: (questions: StudyQuestion[]) => void;
  toggleQuestionUnderstood: (questionId: string) => void;
  toggleQuestionBookmark: (questionId: string) => void;
  deleteQuestion: (questionId: string) => void;
  appendChatMessage: (textbookId: string, chapterId: string | null, message: ChatMessage) => void;
  clearChatThread: (textbookId: string) => void;
  getThreadForTextbook: (textbookId: string) => ChatThread | undefined;
  recordQuizAttempt: (attempt: QuizAttempt) => void;
  updateStudentName: (name: string) => void;
}

const StudyContext = createContext<StudyContextValue | null>(null);

export function StudyProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<StudyWorkspaceState>(() => studyRepository.loadWorkspace());

  useEffect(() => {
    studyRepository.saveWorkspace(state);
  }, [state]);

  const metrics = useMemo(
    () => computeStudyMetrics(state.textbooks, state.questions, state.quizAttempts),
    [state.textbooks, state.questions, state.quizAttempts],
  );

  const addTextbook = (textbook: Textbook) => {
    setState((prev) => ({
      ...prev,
      textbooks: [textbook, ...prev.textbooks],
    }));
  };

  const deleteTextbook = (textbookId: string) => {
    setState((prev) => ({
      ...prev,
      textbooks: prev.textbooks.filter((tb) => tb.id !== textbookId),
      questions: prev.questions.filter((q) => q.textbookId !== textbookId),
      chatThreads: prev.chatThreads.filter((t) => t.textbookId !== textbookId),
      quizAttempts: prev.quizAttempts.filter((a) => a.textbookId !== textbookId),
    }));
  };

  const addQuestions = (newQuestions: StudyQuestion[]) => {
    setState((prev) => ({
      ...prev,
      questions: [...newQuestions, ...prev.questions],
    }));
  };

  const toggleQuestionUnderstood = (questionId: string) => {
    setState((prev) => ({
      ...prev,
      questions: prev.questions.map((q) =>
        q.id === questionId ? { ...q, understood: !q.understood } : q,
      ),
    }));
  };

  const toggleQuestionBookmark = (questionId: string) => {
    setState((prev) => ({
      ...prev,
      questions: prev.questions.map((q) =>
        q.id === questionId ? { ...q, bookmarked: !q.bookmarked } : q,
      ),
    }));
  };

  const deleteQuestion = (questionId: string) => {
    setState((prev) => ({
      ...prev,
      questions: prev.questions.filter((q) => q.id !== questionId),
    }));
  };

  const appendChatMessage = (
    textbookId: string,
    chapterId: string | null,
    message: ChatMessage,
  ) => {
    setState((prev) => {
      const existing = prev.chatThreads.find((t) => t.textbookId === textbookId);
      const updatedAt = new Date().toISOString();
      if (existing) {
        return {
          ...prev,
          chatThreads: prev.chatThreads.map((t) =>
            t.textbookId === textbookId
              ? { ...t, chapterId, messages: [...t.messages, message], updatedAt }
              : t,
          ),
        };
      }
      const nextThread: ChatThread = {
        id: `thread-${Date.now()}`,
        textbookId,
        chapterId,
        messages: [message],
        updatedAt,
      };
      return {
        ...prev,
        chatThreads: [nextThread, ...prev.chatThreads],
      };
    });
  };

  const clearChatThread = (textbookId: string) => {
    setState((prev) => ({
      ...prev,
      chatThreads: prev.chatThreads.filter((t) => t.textbookId !== textbookId),
    }));
  };

  const getThreadForTextbook = (textbookId: string) =>
    state.chatThreads.find((t) => t.textbookId === textbookId);

  const recordQuizAttempt = (attempt: QuizAttempt) => {
    setState((prev) => ({
      ...prev,
      quizAttempts: [attempt, ...prev.quizAttempts],
    }));
  };

  const updateStudentName = (name: string) => {
    const cleaned = name.trim();
    if (!cleaned) return;
    setState((prev) => ({ ...prev, studentName: cleaned.slice(0, 60) }));
  };

  const value: StudyContextValue = {
    state,
    metrics,
    addTextbook,
    deleteTextbook,
    addQuestions,
    toggleQuestionUnderstood,
    toggleQuestionBookmark,
    deleteQuestion,
    appendChatMessage,
    clearChatThread,
    getThreadForTextbook,
    recordQuizAttempt,
    updateStudentName,
  };

  return <StudyContext.Provider value={value}>{children}</StudyContext.Provider>;
}

export function useStudy() {
  const ctx = useContext(StudyContext);
  if (!ctx) {
    throw new Error("useStudy must be used within StudyProvider");
  }
  return ctx;
}
