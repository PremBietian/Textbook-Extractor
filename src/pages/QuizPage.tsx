import { useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  CheckCircle2,
  CheckSquare,
  Loader2,
  RotateCcw,
  XCircle,
} from "lucide-react";
import { AppShell } from "../components/AppShell";
import { EmptyState } from "../components/EmptyState";
import { ErrorBanner } from "../components/ErrorBanner";
import { useStudy } from "../context/StudyContext";
import { generateQuizFromChapter } from "../services/aiService";
import type { QuizAttempt, QuizItem } from "../types/study";
import { buildChapterContext } from "../utils/pdfUtils";
import { calculateQuizScore, formatRelativeDate } from "../utils/studyMetrics";

export function QuizPage() {
  const { state, recordQuizAttempt } = useStudy();

  const [selectedTextbookId, setSelectedTextbookId] = useState(state.textbooks[0]?.id || "");
  const selectedTextbook = useMemo(
    () => state.textbooks.find((tb) => tb.id === selectedTextbookId) || state.textbooks[0] || null,
    [state.textbooks, selectedTextbookId],
  );

  const [selectedChapterId, setSelectedChapterId] = useState(
    selectedTextbook?.chapters[0]?.id || "",
  );

  useEffect(() => {
    if (selectedTextbook && !selectedTextbook.chapters.some((c) => c.id === selectedChapterId)) {
      setSelectedChapterId(selectedTextbook.chapters[0]?.id || "");
    }
  }, [selectedTextbook, selectedChapterId]);

  const selectedChapter = useMemo(
    () =>
      selectedTextbook?.chapters.find((c) => c.id === selectedChapterId) ||
      selectedTextbook?.chapters[0] ||
      null,
    [selectedTextbook, selectedChapterId],
  );

  const [questionCount, setQuestionCount] = useState(5);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [activeItems, setActiveItems] = useState<QuizItem[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [finished, setFinished] = useState(false);

  const currentItem = activeItems[currentIndex] || null;
  const selectedOption = currentItem ? answers[currentItem.id] : undefined;
  const liveScore = calculateQuizScore(activeItems, answers);

  const handleStartQuiz = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);

    if (!selectedTextbook || !selectedChapter) {
      setError("Upload a textbook and choose a chapter first.");
      return;
    }

    const chapterText = buildChapterContext(
      selectedTextbook.pages,
      selectedChapter.pageStart,
      selectedChapter.pageEnd,
    );

    if (chapterText.trim().length < 40) {
      setError("This chapter does not have enough extracted text for a quiz.");
      return;
    }

    setLoading(true);
    try {
      const items = await generateQuizFromChapter({
        textbookTitle: selectedTextbook.title,
        chapterTitle: selectedChapter.title,
        chapterText,
        pageStart: selectedChapter.pageStart,
        pageEnd: selectedChapter.pageEnd,
        questionCount,
      });
      setActiveItems(items);
      setAnswers({});
      setCurrentIndex(0);
      setFinished(false);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to create quiz questions right now.",
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSelectOption = (optionIndex: number) => {
    if (!currentItem || answers[currentItem.id] !== undefined) return;
    setAnswers((prev) => ({ ...prev, [currentItem.id]: optionIndex }));
  };

  const handleAdvance = () => {
    if (currentIndex < activeItems.length - 1) {
      setCurrentIndex((i) => i + 1);
      return;
    }
    if (selectedTextbook && selectedChapter && !finished) {
      const summary = calculateQuizScore(activeItems, answers);
      const attempt: QuizAttempt = {
        id: `attempt-${Date.now()}`,
        textbookId: selectedTextbook.id,
        chapterId: selectedChapter.id,
        chapterTitle: selectedChapter.title,
        totalQuestions: summary.total,
        correctAnswers: summary.correct,
        answers,
        items: activeItems,
        completedAt: new Date().toISOString(),
      };
      recordQuizAttempt(attempt);
    }
    setFinished(true);
  };

  const handleRetrySameQuiz = () => {
    setAnswers({});
    setCurrentIndex(0);
    setFinished(false);
  };

  const handleNewQuiz = () => {
    setActiveItems([]);
    setAnswers({});
    setCurrentIndex(0);
    setFinished(false);
  };

  return (
    <AppShell title="Quiz & Revision" breadcrumb="Quiz & Revision">
      <div className="max-w-3xl">
        <h1 className="font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl">
          Quiz &amp; Revision
        </h1>
        <p className="mt-1.5 text-sm leading-relaxed text-ink-secondary">
          Practice chapter-wise multiple-choice questions generated directly from your uploaded
          textbooks and track your real accuracy over time.
        </p>
      </div>

      {state.textbooks.length === 0 ? (
        <div className="mt-8">
          <EmptyState
            icon={CheckSquare}
            title="Upload a textbook to practice quizzes"
            description="Every MCQ quiz is built from your own textbook chapters with explanations, page citations, and persistent score tracking."
            primaryActionLabel="Upload Textbook"
            primaryActionTo="/upload"
          />
        </div>
      ) : activeItems.length === 0 ? (
        <div className="mt-7 grid gap-6 lg:grid-cols-12">
          <form
            onSubmit={handleStartQuiz}
            className="space-y-5 rounded-2xl border border-line bg-surface p-6 lg:col-span-6"
          >
            <h2 className="font-display text-base font-semibold text-ink">
              Start a chapter-wise quiz
            </h2>

            {error && <ErrorBanner message={error} onDismiss={() => setError(null)} />}

            <div>
              <label htmlFor="quiz-book" className="block text-xs font-medium text-ink">
                Textbook
              </label>
              <select
                id="quiz-book"
                value={selectedTextbook?.id || ""}
                onChange={(e) => setSelectedTextbookId(e.target.value)}
                className="mt-1.5 min-h-[42px] w-full rounded-lg border border-line-strong bg-surface px-3 py-2 text-sm text-ink focus:border-accent focus:outline-none"
              >
                {state.textbooks.map((tb) => (
                  <option key={tb.id} value={tb.id}>
                    {tb.title}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="quiz-chapter" className="block text-xs font-medium text-ink">
                Chapter
              </label>
              <select
                id="quiz-chapter"
                value={selectedChapter?.id || ""}
                onChange={(e) => setSelectedChapterId(e.target.value)}
                className="mt-1.5 min-h-[42px] w-full rounded-lg border border-line-strong bg-surface px-3 py-2 text-sm text-ink focus:border-accent focus:outline-none"
              >
                {selectedTextbook?.chapters.map((ch) => (
                  <option key={ch.id} value={ch.id}>
                    {ch.title} (pp. {ch.pageStart}–{ch.pageEnd})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <span className="block text-xs font-medium text-ink">Number of questions</span>
              <div className="mt-2 inline-flex items-center gap-1 rounded-lg border border-line bg-canvas p-1">
                {[3, 5, 8].map((count) => (
                  <button
                    key={count}
                    type="button"
                    onClick={() => setQuestionCount(count)}
                    className={`min-h-[34px] rounded-md px-4 py-1.5 font-mono text-xs font-medium tabular-nums transition-colors ${
                      questionCount === count
                        ? "bg-accent text-white"
                        : "text-ink-secondary hover:text-ink"
                    }`}
                  >
                    {count} MCQs
                  </button>
                ))}
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-accent px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-accent-hover disabled:opacity-60"
            >
              {loading && <Loader2 className="h-4 w-4 animate-spin" />}
              <span>{loading ? "Generating quiz..." : "Start Practice Quiz"}</span>
            </button>
          </form>

          {/* Past Attempts History */}
          <section className="lg:col-span-6">
            <h2 className="mb-3 font-display text-base font-semibold text-ink">
              Revision history ({state.quizAttempts.length})
            </h2>
            {state.quizAttempts.length === 0 ? (
              <div className="rounded-2xl border border-line bg-surface p-8 text-center">
                <p className="text-sm font-medium text-ink">No quiz attempts recorded yet</p>
                <p className="mt-1 text-xs text-ink-muted">
                  Complete your first chapter quiz to see accuracy scores and review history here.
                </p>
              </div>
            ) : (
              <div className="overflow-hidden rounded-2xl border border-line bg-surface divide-y divide-line">
                {state.quizAttempts.map((attempt) => {
                  const pct =
                    attempt.totalQuestions > 0
                      ? Math.round((attempt.correctAnswers / attempt.totalQuestions) * 100)
                      : 0;
                  return (
                    <div key={attempt.id} className="flex items-center justify-between gap-4 px-5 py-4">
                      <div className="min-w-0">
                        <div className="truncate text-sm font-medium text-ink">
                          {attempt.chapterTitle}
                        </div>
                        <div className="mt-0.5 text-xs text-ink-muted">
                          {formatRelativeDate(attempt.completedAt)} · {attempt.totalQuestions} questions
                        </div>
                      </div>
                      <div className="font-mono text-sm font-semibold text-ink tabular-nums shrink-0">
                        {attempt.correctAnswers}/{attempt.totalQuestions} · {pct}%
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      ) : finished ? (
        <section className="mt-7 max-w-3xl space-y-6">
          <div className="rounded-2xl border border-line bg-surface p-7 sm:p-8">
            <p className="text-xs font-medium text-accent">Quiz complete</p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-ink tabular-nums">
              {liveScore.correct} of {liveScore.total} correct ({liveScore.percent}%)
            </h2>
            <p className="mt-2 text-sm text-ink-secondary">
              Recorded under {selectedChapter?.title}. Review every explanation below before moving
              to the next chapter.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={handleRetrySameQuiz}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-line-strong bg-surface px-5 py-2 text-sm font-medium text-ink hover:bg-canvas"
              >
                <RotateCcw className="h-4 w-4" />
                <span>Retry this quiz</span>
              </button>
              <button
                type="button"
                onClick={handleNewQuiz}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-accent px-5 py-2 text-sm font-medium text-white hover:bg-accent-hover"
              >
                <span>Choose another chapter</span>
              </button>
            </div>
          </div>

          <div className="overflow-hidden rounded-2xl border border-line bg-surface divide-y divide-line">
            {activeItems.map((item, idx) => {
              const userChoice = answers[item.id];
              const isCorrect = userChoice === item.correctIndex;
              return (
                <div key={item.id} className="p-6">
                  <div className="flex items-center gap-2 text-xs font-medium">
                    {isCorrect ? (
                      <span className="inline-flex items-center gap-1 text-emerald-700">
                        <CheckCircle2 className="h-4 w-4" />
                        <span>Correct</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-red-700">
                        <XCircle className="h-4 w-4" />
                        <span>Incorrect</span>
                      </span>
                    )}
                    <span aria-hidden="true" className="text-ink-muted">·</span>
                    <span className="font-mono text-ink-muted tabular-nums">
                      Q{idx + 1} · {item.pageReference}
                    </span>
                  </div>
                  <h3 className="mt-2 font-display text-base font-semibold text-ink">
                    {item.question}
                  </h3>
                  <p className="mt-2 text-xs text-ink-secondary">
                    Correct answer:{" "}
                    <span className="font-semibold text-ink">{item.options[item.correctIndex]}</span>
                  </p>
                  <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
                    {item.explanation}
                  </p>
                </div>
              );
            })}
          </div>
        </section>
      ) : (
        currentItem && (
          <section className="mt-7 max-w-3xl space-y-5">
            <div className="flex items-center justify-between text-xs text-ink-muted font-mono tabular-nums">
              <span>
                Question {currentIndex + 1} of {activeItems.length}
              </span>
              <span>
                Score: {liveScore.correct}/{Object.keys(answers).length}
              </span>
            </div>

            <div className="h-2 w-full overflow-hidden rounded-full bg-surface border border-line">
              <div
                className="h-full rounded-full bg-gradient-to-r from-indigo-600 to-violet-600 transition-all duration-200"
                style={{ width: `${Math.round(((currentIndex + 1) / activeItems.length) * 100)}%` }}
              />
            </div>

            <div className="rounded-2xl border border-line bg-surface p-6 sm:p-8">
              <div className="text-xs text-ink-muted font-mono tabular-nums">
                {selectedChapter?.title} · {currentItem.pageReference}
              </div>
              <h2 className="mt-3 font-display text-lg font-bold leading-snug text-ink sm:text-xl">
                {currentItem.question}
              </h2>

              <div className="mt-6 space-y-3">
                {currentItem.options.map((option, optIdx) => {
                  const answered = selectedOption !== undefined;
                  const isSelected = selectedOption === optIdx;
                  const isRight = optIdx === currentItem.correctIndex;

                  let styleClass =
                    "border-line-strong bg-surface text-ink hover:border-accent/60 hover:bg-canvas";
                  if (answered) {
                    if (isRight) {
                      styleClass = "border-emerald-400 bg-emerald-50 text-emerald-950";
                    } else if (isSelected && !isRight) {
                      styleClass = "border-red-300 bg-red-50 text-red-950";
                    } else {
                      styleClass = "border-line bg-canvas/50 text-ink-muted";
                    }
                  }

                  return (
                    <button
                      key={option}
                      type="button"
                      disabled={answered}
                      onClick={() => handleSelectOption(optIdx)}
                      className={`flex min-h-[48px] w-full items-center justify-between gap-3 rounded-xl border px-4 py-3 text-left text-sm transition-colors ${styleClass}`}
                    >
                      <div className="flex items-start gap-3">
                        <span className="font-mono text-xs font-semibold opacity-75">
                          {String.fromCharCode(65 + optIdx)}.
                        </span>
                        <span className="leading-snug">{option}</span>
                      </div>
                      {answered && isRight && (
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-700" />
                      )}
                      {answered && isSelected && !isRight && (
                        <XCircle className="h-4 w-4 shrink-0 text-red-700" />
                      )}
                    </button>
                  );
                })}
              </div>

              {selectedOption !== undefined && (
                <div className="mt-6 rounded-xl border border-line bg-canvas p-4 text-sm">
                  <div className="flex items-center gap-2 font-semibold text-ink">
                    {selectedOption === currentItem.correctIndex ? (
                      <>
                        <CheckCircle2 className="h-4 w-4 text-emerald-700" />
                        <span className="text-emerald-800">Correct answer</span>
                      </>
                    ) : (
                      <>
                        <XCircle className="h-4 w-4 text-red-700" />
                        <span className="text-red-800">Not quite</span>
                      </>
                    )}
                  </div>
                  <p className="mt-2 leading-relaxed text-ink-secondary">
                    {currentItem.explanation}
                  </p>
                </div>
              )}

              <div className="mt-6 flex items-center justify-between border-t border-line pt-5">
                <button
                  type="button"
                  onClick={handleNewQuiz}
                  className="text-xs font-medium text-ink-muted hover:text-ink"
                >
                  Exit quiz
                </button>
                <button
                  type="button"
                  disabled={selectedOption === undefined}
                  onClick={handleAdvance}
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-accent px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <span>
                    {currentIndex === activeItems.length - 1 ? "Finish & save score" : "Next question"}
                  </span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </section>
        )
      )}
    </AppShell>
  );
}
