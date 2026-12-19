import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { StudyProvider } from "./context/StudyContext";
import { LandingPage } from "./components/LandingPage";
import { DashboardPage } from "./pages/DashboardPage";
import { UploadPage } from "./pages/UploadPage";
import { QuestionsPage } from "./pages/QuestionsPage";
import { AnswerLearningPage } from "./pages/AnswerLearningPage";
import { TutorPage } from "./pages/TutorPage";
import { QuizPage } from "./pages/QuizPage";

export default function App() {
  return (
    <StudyProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/upload" element={<UploadPage />} />
          <Route path="/questions" element={<QuestionsPage />} />
          <Route path="/learn" element={<AnswerLearningPage />} />
          <Route path="/learn/:questionId" element={<AnswerLearningPage />} />
          <Route path="/tutor" element={<TutorPage />} />
          <Route path="/quiz" element={<QuizPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </StudyProvider>
  );
}
