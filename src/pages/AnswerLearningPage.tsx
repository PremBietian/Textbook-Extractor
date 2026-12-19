import { useMemo } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  BookOpenCheck,
  CheckCircle2,
  FileText,
  Lightbulb,
  ListChecks,
  Sparkles,
} from "lucide-react";
import { AppShell } from "../components/AppShell";
import { EmptyState } from "../components/EmptyState";
import { useStudy } from "../context/StudyContext";

export function AnswerLearningPage() {
  const { questionId } = useParams<{ questionId: string }>();
  const navigate = useNavigate();
  const { state, toggleQuestionBookmark, toggleQuestionUnderstood } = useStudy();

  const currentIndex = useMemo(() => {
    if (state.questions.length === 0) return -1;
    if (!questionId) return 0;
    const found = state.questions.findIndex((q) => q.id === questionId);
    return found >= 0 ? found : 0;
  }, [state.questions, questionId]);

  const activeQuestion = currentIndex >= 0 ? state.questions[currentIndex] : null;
  const activeTextbook = activeQuestion
    ? state.textbooks.find((tb) => tb.id === activeQuestion.textbookId)
    : undefined;

  const prevQuestion = currentIndex > 0 ? state.questions[currentIndex - 1] : null;
  const nextQuestion =
    currentIndex >= 0 && currentIndex < state.questions.length - 1
      ? state.questions[currentIndex + 1]
      : null;

  return (
    <AppShell
      title="Answer Learning"
      breadcrumb="Answer Learning"
      actionLabel="Question Generator"
      actionTo="/questions"
    >
      {!activeQuestion ? (
        <div className="mt-4">
          <EmptyState
            icon={BookOpenCheck}
            title="No study answers available yet"
            description="Generate 2-, 5-, or 10-mark questions from an uploaded textbook to explore each answer with an exam-ready writeup, plain-language explanation, real-life example, keywords, and page reference."
            primaryActionLabel={state.textbooks.length > 0 ? "Go to Question Generator" : "Upload Textbook"}
            primaryActionTo={state.textbooks.length > 0 ? "/questions" : "/upload"}
          />
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Question List Rail */}
          <aside className="lg:col-span-4">
            <div className="rounded-xl border border-line bg-surface">
              <div className="border-b border-line px-4 py-3.5">
                <div className="text-xs font-medium text-ink-muted">
                  Generated questions ({state.questions.length})
                </div>
              </div>
              <div className="max-h-[70vh] overflow-y-auto divide-y divide-line">
                {state.questions.map((q) => {
                  const isActive = q.id === activeQuestion.id;
                  return (
                    <button
                      key={q.id}
                      type="button"
                      onClick={() => navigate(`/learn/${encodeURIComponent(q.id)}`)}
                      className={`w-full px-4 py-3.5 text-left transition-colors ${
                        isActive ? "bg-accent-soft" : "hover:bg-canvas"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 text-xs text-ink-muted">
                        <span className="font-mono font-medium text-ink tabular-nums">
                          {q.marks} Marks · {q.pageReference}
                        </span>
                        {q.understood && (
                          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-700 shrink-0" />
                        )}
                      </div>
                      <p
                        className={`mt-1 line-clamp-2 text-sm leading-snug ${
                          isActive ? "font-semibold text-accent" : "font-medium text-ink"
                        }`}
                      >
                        {q.questionText}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>
          </aside>

          {/* Five-Layer Answer Panel */}
          <article className="space-y-6 lg:col-span-8">
            <div className="rounded-2xl border border-line bg-surface p-6 sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-ink-muted">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono font-semibold text-ink tabular-nums">
                    {activeQuestion.marks} Marks
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="capitalize font-medium text-violet-accent">
                    {activeQuestion.importance === "high"
                      ? "High priority"
                      : activeQuestion.importance === "medium"
                        ? "Core concept"
                        : "Standard review"}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{activeQuestion.chapterTitle}</span>
                  {activeTextbook && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="truncate max-w-[180px]">{activeTextbook.title}</span>
                    </>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => toggleQuestionBookmark(activeQuestion.id)}
                    className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                      activeQuestion.bookmarked
                        ? "border-violet-300 bg-violet-soft text-violet-accent"
                        : "border-line-strong bg-surface text-ink-secondary hover:text-ink"
                    }`}
                  >
                    <Bookmark
                      className="h-3.5 w-3.5"
                      fill={activeQuestion.bookmarked ? "currentColor" : "none"}
                    />
                    <span>{activeQuestion.bookmarked ? "Bookmarked" : "Bookmark"}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleQuestionUnderstood(activeQuestion.id)}
                    className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                      activeQuestion.understood
                        ? "border-emerald-300 bg-emerald-50 text-emerald-800"
                        : "border-line-strong bg-surface text-ink hover:bg-canvas"
                    }`}
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    <span>{activeQuestion.understood ? "Understood" : "Mark understood"}</span>
                  </button>
                </div>
              </div>

              <h1 className="mt-4 font-display text-xl font-bold leading-snug tracking-tight text-ink sm:text-2xl">
                {activeQuestion.questionText}
              </h1>

              {/* 1. Exam-ready answer */}
              <section className="mt-8 border-t border-line pt-6">
                <div className="flex items-center gap-2 text-xs font-semibold text-accent">
                  <ListChecks className="h-4 w-4" />
                  <span>Exam-ready answer</span>
                </div>
                <div className="mt-3 whitespace-pre-line text-sm leading-relaxed text-ink sm:text-[15px]">
                  {activeQuestion.examAnswer}
                </div>
              </section>

              {/* 2. Explain like I'm 10 */}
              <section className="mt-7 border-t border-line pt-6">
                <div className="flex items-center gap-2 text-xs font-semibold text-violet-accent">
                  <Sparkles className="h-4 w-4" />
                  <span>Explain like I&apos;m 10</span>
                </div>
                <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-ink-secondary sm:text-[15px]">
                  {activeQuestion.simpleExplanation}
                </p>
              </section>

              {/* 3. Real-life example */}
              <section className="mt-7 border-t border-line pt-6">
                <div className="flex items-center gap-2 text-xs font-semibold text-ink">
                  <Lightbulb className="h-4 w-4 text-amber-700" />
                  <span>Real-life example</span>
                </div>
                <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-ink-secondary sm:text-[15px]">
                  {activeQuestion.realLifeExample}
                </p>
              </section>

              {/* 4. Important keywords & 5. Textbook page reference */}
              <div className="mt-7 grid gap-6 border-t border-line pt-6 sm:grid-cols-2">
                <section>
                  <div className="text-xs font-semibold text-ink">Important keywords</div>
                  <p className="mt-2.5 text-sm leading-relaxed text-ink-secondary">
                    {activeQuestion.keywords.length > 0
                      ? activeQuestion.keywords.join(" · ")
                      : "No keywords listed for this question."}
                  </p>
                </section>

                <section>
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-ink">
                    <FileText className="h-3.5 w-3.5 text-accent" />
                    <span>Textbook page reference</span>
                  </div>
                  <p className="mt-2.5 font-mono text-sm font-semibold text-ink tabular-nums">
                    {activeQuestion.pageReference}
                  </p>
                  {activeTextbook && (
                    <Link
                      to={`/tutor?textbookId=${encodeURIComponent(activeTextbook.id)}`}
                      className="mt-1.5 inline-block text-xs font-medium text-accent hover:text-accent-hover"
                    >
                      Ask AI Tutor about this page
                    </Link>
                  )}
                </section>
              </div>
            </div>

            {/* Prev / Next Navigation */}
            <div className="flex items-center justify-between gap-4">
              {prevQuestion ? (
                <Link
                  to={`/learn/${encodeURIComponent(prevQuestion.id)}`}
                  className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-line-strong bg-surface px-4 py-2 text-xs font-medium text-ink hover:bg-canvas"
                >
                  <ArrowLeft className="h-4 w-4" />
                  <span>Previous question</span>
                </Link>
              ) : (
                <span />
              )}

              {nextQuestion && (
                <Link
                  to={`/learn/${encodeURIComponent(nextQuestion.id)}`}
                  className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-accent px-4 py-2 text-xs font-medium text-white hover:bg-accent-hover"
                >
                  <span>Next question</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              )}
            </div>
          </article>
        </div>
      )}
    </AppShell>
  );
}
