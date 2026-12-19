import type { StudyWorkspaceState } from "../types/study";

const STORAGE_KEY = "studymate_workspace_v1";

export const DEFAULT_WORKSPACE_STATE: StudyWorkspaceState = {
  studentName: "Student",
  textbooks: [],
  questions: [],
  chatThreads: [],
  quizAttempts: [],
};

/**
 * Repository contract ready to be backed by Firebase Firestore or a remote SQL API.
 * Currently persists locally in browser storage so uploaded textbooks and study state
 * survive page reloads without requiring authentication during frontend development.
 */
export interface StudyRepository {
  loadWorkspace(): StudyWorkspaceState;
  saveWorkspace(state: StudyWorkspaceState): void;
  clearWorkspace(): void;
}

class LocalStorageStudyRepository implements StudyRepository {
  loadWorkspace(): StudyWorkspaceState {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return DEFAULT_WORKSPACE_STATE;
      const parsed = JSON.parse(raw) as Partial<StudyWorkspaceState>;
      return {
        studentName: typeof parsed.studentName === "string" && parsed.studentName.trim() ? parsed.studentName : "Student",
        textbooks: Array.isArray(parsed.textbooks) ? parsed.textbooks : [],
        questions: Array.isArray(parsed.questions) ? parsed.questions : [],
        chatThreads: Array.isArray(parsed.chatThreads) ? parsed.chatThreads : [],
        quizAttempts: Array.isArray(parsed.quizAttempts) ? parsed.quizAttempts : [],
      };
    } catch {
      return DEFAULT_WORKSPACE_STATE;
    }
  }

  saveWorkspace(state: StudyWorkspaceState): void {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (err) {
      console.warn("Unable to persist workspace locally:", err);
    }
  }

  clearWorkspace(): void {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage removal errors
    }
  }
}

export const studyRepository: StudyRepository = new LocalStorageStudyRepository();
