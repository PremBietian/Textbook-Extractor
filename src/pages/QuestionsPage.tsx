import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  ArrowRight,
  Bookmark,
  CheckCircle2,
  FileQuestion,
  Flag,
  Loader2,
  Trash2,
} from "lucide-react";
import { AppShell } from "../components/AppShell";
import { EmptyState } from "../components/EmptyState";
import { ErrorBanner } from "../components/ErrorBanner";
import { useStudy } from "../context/StudyContext";
import { generateQuestionsFromChapter } from "../services/aiService";
import type { ImportanceLevel, MarkValue } from "../types/study";
import { buildChapterContext } from "../utils/pdfUtils";
import { validateQuestionCounts } from "../utils/validation";

function importanceLabel(level: ImportanceLevel): { text: string; colorClass: string } {
  if (level === "high") return { text: "High priority", colorClass: "text-amber-800" };
  if (level === "medium") return { text: "Core concept", colorClass: "text-violet-accent" };
  return { text: "Standard review", colorClass: "text-ink-muted" };
}

export function QuestionsPage() {
  const [searchParams] = useSearchParams();
  const {
    state,
    addQuestions,
    toggleQuestionBookmark,
    toggleQuestionUnderstood,
    deleteQuestion,
  } = useStudy();

  const initialTextbookId = searchParams.get("textbookId") || state.textbooks[0]?.id || "";
  const [selectedTextbookId, setSelectedTextbookId] = useState(initialTextbookId);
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

  const [twoMarkCount, setTwoMarkCount] = useState(2);
  const [fiveMarkCount, setFiveMarkCount] = useState(2);
  const [tenMarkCount, setTenMarkCount] = useState(1);
  const [markFilter, setMarkFilter] = useState<"all" | MarkValue>("all");
  const [priorityFilter, setPriorityFilter] = useState<"all" | ImportanceLevel>("all");
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successNote, setSuccessNote] = useState<string | null>(null);

  const handleGenerate = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);
    setSuccessNote(null);

    if (!selectedTextbook || !selectedChapter) {
      setError("Upload a textbook and choose a chapter before generating questions.");
      return;
    }

    const validation = validateQuestionCounts({
      twoMark: twoMarkCount,
      fiveMark: fiveMarkCount,
      tenMark: tenMarkCount,
    });
    if (!validation.valid) {
      setError(validation.error || "Check your question counts.");
      return;
    }

    const chapterText = buildChapterContext(
      selectedTextbook.pages,
      selectedChapter.pageStart,
      selectedChapter.pageEnd,
    );

    if (chapterText.trim().length < 40) {
      setError("This chapter does not contain enough readable text to generate questions.");
      return;
    }

    setGenerating(true);
    try {
      const generated = await generateQuestionsFromChapter({
        textbookId: selectedTextbook.id,
        textbookTitle: selectedTextbook.title,
        chapterId: selectedChapter.id,
        chapterTitle: selectedChapter.title,
        chapterText,
        pageStart: selectedChapter.pageStart,
        pageEnd: selectedChapter.pageEnd,
        counts: {
          twoMark: twoMarkCount,
          fiveMark: fiveMarkCount,
          tenMark: tenMarkCount,
        },
      });
      addQuestions(generated);
      setSuccessNote(
        `Generated ${generated.length} exam questions from ${selectedChapter.title}.`,
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not generate questions right now. Please try again.",
      );
    } finally {
      setGenerating(false);
    }
  };

  const filteredQuestions = useMemo(() => {
    return state.questions.filter((q) => {
      if (selectedTextbook && q.textbookId !== selectedTextbook.id) return false;
      if (markFilter !== "all" && q.marks !== markFilter) return false;
      if (priorityFilter !== "all" && q.importance !== priorityFilter) return false;
      return true;
    });
  }, [state.questions, selectedTextbook, markFilter, priorityFilter]);

  return (
    <AppShell title="Question Generator" breadcrumb="Question Generator">
      <div className="max-w-3xl">
        <h1 className="font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl">
          Question Generator
        </h1>
        <p className="mt-1.5 text-sm leading-relaxed text-ink-secondary">
          Select a chapter from an uploaded textbook and choose how many 2-mark, 5-mark, and
          10-mark exam questions to generate with structured five-layer answers.
        </p>
      </div>

      {state.textbooks.length === 0 ? (
        <div className="mt-8">
          <EmptyState
            icon={FileQuestion}
            title="Upload a textbook to generate questions"
            description="Questions are generated strictly from your own uploaded PDF chapters with exact page references and mark weights."
            primaryActionLabel="Upload Textbook"
            primaryActionTo="/upload"
          />
        </div>
      ) : (
        <div className="mt-7 grid gap-6 lg:grid-cols-12">
          {/* Generator Control Panel */}
          <form
            onSubmit={handleGenerate}
            className="h-fit space-y-5 rounded-2xl border border-line bg-surface p-6 lg:col-span-4"
          >
            <h2 className="font-display text-base font-semibold text-ink">
              Configure question set
            </h2>

            <div>
              <label htmlFor="qg-textbook" className="block text-xs font-medium text-ink">
                Textbook
              </label>
              <select
                id="qg-textbook"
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
              <label htmlFor="qg-chapter" className="block text-xs font-medium text-ink">
                Chapter or section
              </label>
              <select
                id="qg-chapter"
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
              {selectedChapter && (
                <p className="mt-1.5 text-xs text-ink-muted tabular-nums">
                  {selectedChapter.wordCount.toLocaleString()} words extracted · Pages{" "}
                  {selectedChapter.pageStart}–{selectedChapter.pageEnd}
                </p>
              )}
            </div>

            <div className="space-y-3 border-t border-line pt-4">
              <div className="text-xs font-medium text-ink">Questions by mark weight</div>

              <div className="flex items-center justify-between gap-3">
                <label htmlFor="count-2m" className="text-sm text-ink-secondary">
                  2-mark (recall)
                </label>
                <input
                  id="count-2m"
                  type="number"
                  min={0}
                  max={6}
                  value={twoMarkCount}
                  onChange={(e) => setTwoMarkCount(Math.max(0, Math.min(6, Number(e.target.value) || 0)))}
                  className="min-h-[38px] w-20 rounded-lg border border-line-strong bg-surface px-3 py-1.5 text-right font-mono text-sm tabular-nums text-ink focus:border-accent focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-between gap-3">
                <label htmlFor="count-5m" className="text-sm text-ink-secondary">
                  5-mark (concept)
                </label>
                <input
                  id="count-5m"
                  type="number"
                  min={0}
                  max={5}
                  value={fiveMarkCount}
                  onChange={(e) => setFiveMarkCount(Math.max(0, Math.min(5, Number(e.target.value) || 0)))}
                  className="min-h-[38px] w-20 rounded-lg border border-line-strong bg-surface px-3 py-1.5 text-right font-mono text-sm tabular-nums text-ink focus:border-accent focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-between gap-3">
                <label htmlFor="count-10m" className="text-sm text-ink-secondary">
                  10-mark (analytical)
                </label>
                <input
                  id="count-10m"
                  type="number"
                  min={0}
                  max={3}
                  value={tenMarkCount}
                  onChange={(e) => setTenMarkCount(Math.max(0, Math.min(3, Number(e.target.value) || 0)))}
                  className="min-h-[38px] w-20 rounded-lg border border-line-strong bg-surface px-3 py-1.5 text-right font-mono text-sm tabular-nums text-ink focus:border-accent focus:outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={generating}
              className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-accent px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-60"
            >
              {generating && <Loader2 className="h-4 w-4 animate-spin" />}
              <span>{generating ? "Generating questions..." : "Generate Questions"}</span>
            </button>

            <p className="text-xs leading-relaxed text-ink-muted">
              Every generated question includes an exam-ready answer, a plain-language breakdown,
              a real-life example, keywords, and its textbook page reference.
            </p>
          </form>

          {/* Question List Panel */}
          <section className="space-y-4 lg:col-span-8">
            {error && <ErrorBanner message={error} onDismiss={() => setError(null)} />}

            {successNote && (
              <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50/70 px-4 py-3 text-sm font-medium text-emerald-900">
                <CheckCircle2 className="h-4 w-4 text-emerald-700 shrink-0" />
                <span>{successNote}</span>
              </div>
            )}

            {/* Filter Toolbar */}
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div
                role="tablist"
                aria-label="Filter questions by mark weight"
                className="inline-flex w-fit items-center gap-1 rounded-lg border border-line bg-surface p-1"
              >
                {(
                  [
                    { key: "all", label: "All" },
                    { key: 2, label: "2-Mark" },
                    { key: 5, label: "5-Mark" },
                    { key: 10, label: "10-Mark" },
                  ] as const
                ).map((tab) => (
                  <button
                    key={String(tab.key)}
                    type="button"
                    role="tab"
                    aria-selected={markFilter === tab.key}
                    onClick={() => setMarkFilter(tab.key)}
                    className={`min-h-[34px] rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                      markFilter === tab.key
                        ? "bg-accent text-white"
                        : "text-ink-secondary hover:text-ink"
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-2">
                <label htmlFor="priority-filter" className="text-xs text-ink-muted whitespace-nowrap">
                  Priority
                </label>
                <select
                  id="priority-filter"
                  value={priorityFilter}
                  onChange={(e) => setPriorityFilter(e.target.value as "all" | ImportanceLevel)}
                  className="min-h-[36px] rounded-lg border border-line-strong bg-surface px-3 py-1.5 text-xs text-ink focus:border-accent focus:outline-none"
                >
                  <option value="all">All priorities</option>
                  <option value="high">High priority</option>
                  <option value="medium">Core concept</option>
                  <option value="standard">Standard review</option>
                </select>
              </div>
            </div>

            {filteredQuestions.length === 0 ? (
              <div className="rounded-xl border border-line bg-surface px-6 py-14 text-center">
                <div className="mx-auto mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-accent-soft text-accent">
                  <FileQuestion className="h-5 w-5" />
                </div>
                <h3 className="font-display text-base font-semibold text-ink">
                  {state.questions.length === 0
                    ? "No questions generated yet"
                    : "No questions match the active filters"}
                </h3>
                <p className="mx-auto mt-1.5 max-w-md text-sm text-ink-secondary">
                  {state.questions.length === 0
                    ? "Choose your mark distribution on the left and click Generate Questions to build your chapter practice bank."
                    : "Try switching the mark filter back to All or selecting another textbook chapter."}
                </p>
              </div>
            ) : (
              <div className="overflow-hidden rounded-xl border border-line bg-surface divide-y divide-line">
                {filteredQuestions.map((q) => {
                  const imp = importanceLabel(q.importance);
                  return (
                    <article key={q.id} className="p-5 transition-colors hover:bg-canvas/40">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <div className="flex flex-wrap items-center gap-2 text-ink-muted">
                          <span className="font-mono font-semibold text-ink tabular-nums">
                            {q.marks} Marks
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className={`inline-flex items-center gap-1 font-medium ${imp.colorClass}`}>
                            <Flag className="h-3 w-3" />
                            <span>{imp.text}</span>
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono tabular-nums">{q.pageReference}</span>
                          <span aria-hidden="true">·</span>
                          <span className="truncate max-w-[200px]">{q.chapterTitle}</span>
                        </div>

                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => toggleQuestionUnderstood(q.id)}
                            aria-label={q.understood ? "Mark as needing review" : "Mark as understood"}
                            className={`inline-flex h-8 w-8 items-center justify-center rounded-lg transition-colors ${
                              q.understood
                                ? "bg-emerald-50 text-emerald-700"
                                : "text-ink-muted hover:bg-canvas hover:text-ink"
                            }`}
                          >
                            <CheckCircle2 className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => toggleQuestionBookmark(q.id)}
                            aria-label={q.bookmarked ? "Remove bookmark" : "Bookmark question"}
                            className={`inline-flex h-8 w-8 items-center justify-center rounded-lg transition-colors ${
                              q.bookmarked
                                ? "bg-violet-soft text-violet-accent"
                                : "text-ink-muted hover:bg-canvas hover:text-ink"
                            }`}
                          >
                            <Bookmark className="h-4 w-4" fill={q.bookmarked ? "currentColor" : "none"} />
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteQuestion(q.id)}
                            aria-label="Delete question"
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-ink-muted transition-colors hover:bg-canvas hover:text-red-700"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>

                      <h3 className="mt-2.5 font-display text-base font-semibold leading-snug text-ink">
                        {q.questionText}
                      </h3>

                      <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                        <div className="text-xs text-ink-muted">
                          {q.keywords.length > 0 && (
                            <span>Keywords: {q.keywords.slice(0, 4).join(" · ")}</span>
                          )}
                        </div>
                        <Link
                          to={`/learn/${encodeURIComponent(q.id)}`}
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-accent transition-colors hover:text-accent-hover whitespace-nowrap shrink-0"
                        >
                          <span>Study 5-layer answer</span>
                          <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      )}
    </AppShell>
  );
}
