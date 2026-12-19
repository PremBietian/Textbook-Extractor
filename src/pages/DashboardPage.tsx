import { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  BookOpen,
  Check,
  CheckSquare,
  FileQuestion,
  MessageSquareText,
  Pencil,
  Trash2,
  Upload,
} from "lucide-react";
import { AppShell } from "../components/AppShell";
import { EmptyState } from "../components/EmptyState";
import { useStudy } from "../context/StudyContext";
import { formatFileSize } from "../utils/pdfUtils";
import { formatRelativeDate } from "../utils/studyMetrics";

export function DashboardPage() {
  const { state, metrics, deleteTextbook, updateStudentName } = useStudy();
  const [editingName, setEditingName] = useState(false);
  const [nameInput, setNameInput] = useState(state.studentName);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const handleSaveName = (event: React.FormEvent) => {
    event.preventDefault();
    if (nameInput.trim()) {
      updateStudentName(nameInput);
    }
    setEditingName(false);
  };

  const recentTextbooks = state.textbooks.slice(0, 6);
  const recentAttempts = state.quizAttempts.slice(0, 4);

  return (
    <AppShell title="Dashboard" breadcrumb="Dashboard">
      {/* Welcome header */}
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          {editingName ? (
            <form onSubmit={handleSaveName} className="flex flex-wrap items-center gap-2">
              <label htmlFor="student-name-input" className="sr-only">
                Your name
              </label>
              <input
                id="student-name-input"
                type="text"
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                maxLength={60}
                autoFocus
                className="min-h-[40px] rounded-lg border border-line-strong bg-surface px-3 py-1.5 text-lg font-semibold text-ink focus:border-accent focus:outline-none"
              />
              <button
                type="submit"
                aria-label="Save name"
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-accent px-3.5 py-1.5 text-xs font-medium text-white hover:bg-accent-hover"
              >
                <Check className="h-3.5 w-3.5" />
                <span>Save</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setNameInput(state.studentName);
                  setEditingName(false);
                }}
                className="min-h-[40px] rounded-lg border border-line bg-surface px-3.5 py-1.5 text-xs font-medium text-ink-secondary hover:text-ink"
              >
                Cancel
              </button>
            </form>
          ) : (
            <div className="flex items-center gap-2">
              <h1 className="font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl">
                Welcome back, {state.studentName}
              </h1>
              <button
                type="button"
                onClick={() => {
                  setNameInput(state.studentName);
                  setEditingName(true);
                }}
                aria-label="Edit student name"
                className="rounded-lg p-1.5 text-ink-muted transition-colors hover:bg-surface hover:text-ink"
              >
                <Pencil className="h-4 w-4" />
              </button>
            </div>
          )}
          <p className="mt-1.5 text-sm text-ink-secondary">
            Track your uploaded textbooks, generated exam questions, and chapter revision progress.
          </p>
        </div>

        <Link
          to="/upload"
          className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-lg bg-accent px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-accent-hover whitespace-nowrap shrink-0 sm:hidden"
        >
          <Upload className="h-4 w-4" />
          <span>Upload Textbook</span>
        </Link>
      </section>

      {/* Metrics Strip */}
      <section aria-label="Study metrics" className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-line bg-surface p-5">
          <div className="text-xs font-medium text-ink-muted">Uploaded textbooks</div>
          <div className="mt-2 font-display text-3xl font-bold tracking-tight text-ink tabular-nums">
            {metrics.totalTextbooks}
          </div>
          <div className="mt-2 text-xs text-ink-muted tabular-nums">
            {metrics.totalChapters} indexed {metrics.totalChapters === 1 ? "chapter" : "chapters"}
          </div>
        </div>

        <div className="rounded-xl border border-line bg-surface p-5">
          <div className="text-xs font-medium text-ink-muted">Questions generated</div>
          <div className="mt-2 font-display text-3xl font-bold tracking-tight text-ink tabular-nums">
            {metrics.totalQuestions}
          </div>
          <div className="mt-2 text-xs text-ink-muted font-mono tabular-nums">
            {metrics.markBreakdown[2]}×2m · {metrics.markBreakdown[5]}×5m · {metrics.markBreakdown[10]}×10m
          </div>
        </div>

        <div className="rounded-xl border border-line bg-surface p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-ink-muted">Study progress</span>
            <span className="font-mono text-xs font-semibold text-accent tabular-nums">
              {metrics.studyProgressPercent}%
            </span>
          </div>
          <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-canvas">
            <div
              role="progressbar"
              aria-valuenow={metrics.studyProgressPercent}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="Study progress percentage"
              className="h-full rounded-full bg-gradient-to-r from-indigo-600 to-violet-600 transition-all duration-300"
              style={{ width: `${metrics.studyProgressPercent}%` }}
            />
          </div>
          <div className="mt-2.5 text-xs text-ink-muted tabular-nums">
            {metrics.understoodQuestions} of {metrics.totalQuestions} questions mastered
          </div>
        </div>

        <div className="rounded-xl border border-line bg-surface p-5">
          <div className="text-xs font-medium text-ink-muted">Quiz accuracy</div>
          <div className="mt-2 font-display text-3xl font-bold tracking-tight text-ink tabular-nums">
            {metrics.quizAccuracyPercent !== null ? `${metrics.quizAccuracyPercent}%` : "—"}
          </div>
          <div className="mt-2 text-xs text-ink-muted tabular-nums">
            {metrics.totalQuizAttempts}{" "}
            {metrics.totalQuizAttempts === 1 ? "completed attempt" : "completed attempts"}
          </div>
        </div>
      </section>

      {/* Main Content Grid */}
      <div className="mt-8 grid gap-6 lg:grid-cols-12">
        {/* Recently Uploaded Textbooks */}
        <section className="lg:col-span-8">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-display text-base font-semibold text-ink">
              Recently uploaded textbooks
            </h2>
            {state.textbooks.length > 0 && (
              <Link
                to="/upload"
                className="text-xs font-medium text-accent transition-colors hover:text-accent-hover"
              >
                Manage library
              </Link>
            )}
          </div>

          {recentTextbooks.length === 0 ? (
            <EmptyState
              icon={BookOpen}
              title="No textbooks uploaded yet"
              description="Upload your first PDF textbook to extract chapters, generate exam-weighted questions, and start grounded tutoring sessions."
              primaryActionLabel="Upload Your First PDF"
              primaryActionTo="/upload"
            />
          ) : (
            <div className="overflow-hidden rounded-xl border border-line bg-surface divide-y divide-line">
              {recentTextbooks.map((tb) => (
                <div
                  key={tb.id}
                  className="flex flex-col justify-between gap-4 p-5 transition-colors hover:bg-canvas/60 sm:flex-row sm:items-center"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2.5">
                      <BookOpen className="h-4 w-4 shrink-0 text-accent" strokeWidth={1.85} />
                      <h3 className="truncate font-display text-sm font-semibold text-ink">
                        {tb.title}
                      </h3>
                    </div>
                    <div className="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-ink-muted">
                      <span>{tb.subject}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{tb.pageCount} pages</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{tb.chapters.length} chapters</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{formatFileSize(tb.fileSizeBytes)}</span>
                      <span aria-hidden="true">·</span>
                      <span>{formatRelativeDate(tb.uploadedAt)}</span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <Link
                      to={`/questions?textbookId=${encodeURIComponent(tb.id)}`}
                      className="inline-flex min-h-[34px] items-center rounded-lg border border-line-strong bg-surface px-3 py-1.5 text-xs font-medium text-ink transition-colors hover:bg-canvas whitespace-nowrap"
                    >
                      Questions
                    </Link>
                    <Link
                      to={`/tutor?textbookId=${encodeURIComponent(tb.id)}`}
                      className="inline-flex min-h-[34px] items-center rounded-lg border border-line-strong bg-surface px-3 py-1.5 text-xs font-medium text-ink transition-colors hover:bg-canvas whitespace-nowrap"
                    >
                      Tutor
                    </Link>
                    {confirmDeleteId === tb.id ? (
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            deleteTextbook(tb.id);
                            setConfirmDeleteId(null);
                          }}
                          className="min-h-[34px] rounded-lg bg-red-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-red-700"
                        >
                          Remove
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="min-h-[34px] rounded-lg border border-line px-2.5 py-1.5 text-xs font-medium text-ink-secondary hover:text-ink"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(tb.id)}
                        aria-label={`Remove ${tb.title}`}
                        className="inline-flex h-[34px] w-[34px] items-center justify-center rounded-lg border border-transparent text-ink-muted transition-colors hover:border-line hover:bg-surface hover:text-red-700"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Quick Actions & Recent Quiz Attempts */}
        <aside className="space-y-6 lg:col-span-4">
          <section>
            <h2 className="mb-3 font-display text-base font-semibold text-ink">Quick actions</h2>
            <div className="overflow-hidden rounded-xl border border-line bg-surface divide-y divide-line">
              {[
                {
                  to: "/upload",
                  label: "Upload textbook PDF",
                  desc: "Extract pages and detect chapters",
                  icon: Upload,
                },
                {
                  to: "/questions",
                  label: "Generate exam questions",
                  desc: "Create 2-, 5-, and 10-mark sets",
                  icon: FileQuestion,
                },
                {
                  to: "/tutor",
                  label: "Ask the AI Tutor",
                  desc: "Clarify concepts with page citations",
                  icon: MessageSquareText,
                },
                {
                  to: "/quiz",
                  label: "Start chapter quiz",
                  desc: "Practice MCQs and track accuracy",
                  icon: CheckSquare,
                },
              ].map(({ to, label, desc, icon: Icon }) => (
                <Link
                  key={to}
                  to={to}
                  className="group flex items-center justify-between gap-3 px-4 py-3.5 transition-colors hover:bg-canvas"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-accent-soft text-accent">
                      <Icon className="h-4 w-4" strokeWidth={1.85} />
                    </div>
                    <div className="min-w-0">
                      <div className="truncate text-sm font-medium text-ink">{label}</div>
                      <div className="truncate text-xs text-ink-muted">{desc}</div>
                    </div>
                  </div>
                  <ArrowRight className="h-4 w-4 shrink-0 text-ink-muted transition-transform group-hover:translate-x-0.5 group-hover:text-accent" />
                </Link>
              ))}
            </div>
          </section>

          {recentAttempts.length > 0 && (
            <section>
              <h2 className="mb-3 font-display text-base font-semibold text-ink">
                Recent quiz scores
              </h2>
              <div className="overflow-hidden rounded-xl border border-line bg-surface divide-y divide-line">
                {recentAttempts.map((attempt) => {
                  const pct =
                    attempt.totalQuestions > 0
                      ? Math.round((attempt.correctAnswers / attempt.totalQuestions) * 100)
                      : 0;
                  return (
                    <div key={attempt.id} className="flex items-center justify-between gap-3 px-4 py-3">
                      <div className="min-w-0">
                        <div className="truncate text-sm font-medium text-ink">
                          {attempt.chapterTitle}
                        </div>
                        <div className="text-xs text-ink-muted">
                          {formatRelativeDate(attempt.completedAt)}
                        </div>
                      </div>
                      <div className="font-mono text-sm font-semibold text-ink tabular-nums shrink-0">
                        {attempt.correctAnswers}/{attempt.totalQuestions} ({pct}%)
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          )}
        </aside>
      </div>
    </AppShell>
  );
}
