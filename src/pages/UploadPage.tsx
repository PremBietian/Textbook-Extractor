import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  FileText,
  Loader2,
  Trash2,
  Upload,
} from "lucide-react";
import { AppShell } from "../components/AppShell";
import { ErrorBanner } from "../components/ErrorBanner";
import { useStudy } from "../context/StudyContext";
import { extractTextbookFromPdf, type ExtractionProgress } from "../utils/pdfExtractor";
import { cleanFileTitle, formatFileSize } from "../utils/pdfUtils";
import { formatRelativeDate } from "../utils/studyMetrics";
import { validatePdfFile } from "../utils/validation";

const PROCESSING_STEPS: Array<{ key: ExtractionProgress["stage"]; label: string }> = [
  { key: "reading", label: "Read PDF file" },
  { key: "extracting", label: "Extract page text" },
  { key: "indexing", label: "Detect chapters" },
  { key: "complete", label: "Ready for study" },
];

export function UploadPage() {
  const { state, addTextbook, deleteTextbook } = useStudy();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [titleInput, setTitleInput] = useState("");
  const [subjectInput, setSubjectInput] = useState("");
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [progress, setProgress] = useState<ExtractionProgress | null>(null);
  const [processing, setProcessing] = useState(false);
  const [lastUploadedId, setLastUploadedId] = useState<string | null>(null);
  const [expandedBookId, setExpandedBookId] = useState<string | null>(null);

  const handleFileSelection = (file: File | undefined) => {
    if (!file) return;
    setError(null);
    setLastUploadedId(null);

    const validation = validatePdfFile(file);
    if (!validation.valid) {
      setError(validation.error || "Invalid PDF file.");
      setSelectedFile(null);
      return;
    }

    setSelectedFile(file);
    setTitleInput(cleanFileTitle(file.name));
  };

  const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(false);
    const file = event.dataTransfer.files?.[0];
    handleFileSelection(file);
  };

  const handleProcessTextbook = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!selectedFile) {
      setError("Select or drop a PDF textbook before starting upload.");
      return;
    }

    setError(null);
    setProcessing(true);
    setProgress({ stage: "reading", percent: 8, detail: "Preparing PDF document..." });

    try {
      const textbook = await extractTextbookFromPdf(
        selectedFile,
        subjectInput,
        titleInput,
        (next) => setProgress(next),
      );
      addTextbook(textbook);
      setLastUploadedId(textbook.id);
      setExpandedBookId(textbook.id);
      setSelectedFile(null);
      setTitleInput("");
      setSubjectInput("");
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to process this PDF file. Please verify it contains selectable text.",
      );
      setProgress(null);
    } finally {
      setProcessing(false);
    }
  };

  const activeStageIndex = progress
    ? PROCESSING_STEPS.findIndex((s) => s.key === progress.stage)
    : -1;

  return (
    <AppShell
      title="Upload Textbook"
      breadcrumb="Upload Textbook"
      actionLabel="View Dashboard"
      actionTo="/dashboard"
    >
      <div className="max-w-3xl">
        <h1 className="font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl">
          Upload a textbook PDF
        </h1>
        <p className="mt-1.5 text-sm leading-relaxed text-ink-secondary">
          Your PDF is parsed directly in the browser to extract page counts, readable text, and
          chapter boundaries. Nothing is pre-populated or simulated.
        </p>
      </div>

      {error && (
        <div className="mt-6 max-w-3xl">
          <ErrorBanner message={error} onDismiss={() => setError(null)} />
        </div>
      )}

      <div className="mt-6 grid gap-6 lg:grid-cols-12 lg:items-start">
      {/* Upload & Form Card */}
      <form onSubmit={handleProcessTextbook} className="space-y-6 rounded-2xl border border-line bg-surface p-6 sm:p-8 lg:col-span-7">
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          className={`flex flex-col items-center justify-center rounded-xl border-2 border-dashed px-6 py-12 text-center transition-colors ${
            isDragging
              ? "border-accent bg-accent-soft/60"
              : selectedFile
                ? "border-violet-accent/50 bg-violet-soft/40"
                : "border-line-strong bg-canvas/70 hover:border-accent/60"
          }`}
        >
          <input
            ref={fileInputRef}
            id="textbook-file-input"
            type="file"
            accept=".pdf,application/pdf"
            disabled={processing}
            onChange={(e) => handleFileSelection(e.target.files?.[0])}
            className="sr-only"
          />

          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-accent-soft text-accent">
            {selectedFile ? <FileText className="h-6 w-6" /> : <Upload className="h-6 w-6" />}
          </div>

          {selectedFile ? (
            <div className="mt-4">
              <p className="text-sm font-semibold text-ink">{selectedFile.name}</p>
              <p className="mt-1 text-xs text-ink-muted tabular-nums">
                {formatFileSize(selectedFile.size)} · Ready to extract chapters
              </p>
              {!processing && (
                <button
                  type="button"
                  onClick={() => {
                    setSelectedFile(null);
                    setTitleInput("");
                    if (fileInputRef.current) fileInputRef.current.value = "";
                  }}
                  className="mt-3 text-xs font-medium text-accent hover:text-accent-hover"
                >
                  Choose a different file
                </button>
              )}
            </div>
          ) : (
            <div className="mt-4">
              <p className="text-sm font-semibold text-ink">
                Drag and drop your PDF textbook here
              </p>
              <p className="mt-1 text-xs text-ink-muted">
                Text-based PDF files up to 25 MB (up to 120 pages indexed per upload)
              </p>
              <label
                htmlFor="textbook-file-input"
                className="mt-5 inline-flex min-h-[40px] cursor-pointer items-center justify-center rounded-lg border border-line-strong bg-surface px-5 py-2 text-xs font-medium text-ink transition-colors hover:bg-canvas"
              >
                Select PDF File
              </label>
            </div>
          )}
        </div>

        {/* Metadata Inputs */}
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="tb-title" className="block text-xs font-medium text-ink">
              Textbook title
            </label>
            <input
              id="tb-title"
              type="text"
              value={titleInput}
              disabled={processing}
              onChange={(e) => setTitleInput(e.target.value)}
              placeholder="e.g., Principles of Microeconomics"
              className="mt-1.5 min-h-[42px] w-full rounded-lg border border-line-strong bg-surface px-3.5 py-2 text-sm text-ink placeholder:text-ink-muted/70 focus:border-accent focus:outline-none disabled:bg-canvas"
            />
          </div>
          <div>
            <label htmlFor="tb-subject" className="block text-xs font-medium text-ink">
              Subject or course
            </label>
            <input
              id="tb-subject"
              type="text"
              value={subjectInput}
              disabled={processing}
              onChange={(e) => setSubjectInput(e.target.value)}
              placeholder="e.g., Economics, Biology, Physics"
              className="mt-1.5 min-h-[42px] w-full rounded-lg border border-line-strong bg-surface px-3.5 py-2 text-sm text-ink placeholder:text-ink-muted/70 focus:border-accent focus:outline-none disabled:bg-canvas"
            />
          </div>
        </div>

        {/* Processing Status */}
        {progress && (
          <div className="rounded-xl border border-line bg-canvas p-5">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-2 text-sm font-medium text-ink">
                {processing ? (
                  <Loader2 className="h-4 w-4 animate-spin text-accent" />
                ) : (
                  <CheckCircle2 className="h-4 w-4 text-emerald-700" />
                )}
                <span>{progress.detail}</span>
              </div>
              <span className="font-mono text-xs font-semibold text-accent tabular-nums">
                {progress.percent}%
              </span>
            </div>

            <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-surface">
              <div
                role="progressbar"
                aria-valuenow={progress.percent}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label="Textbook processing progress"
                className="h-full rounded-full bg-gradient-to-r from-indigo-600 to-violet-600 transition-all duration-200"
                style={{ width: `${progress.percent}%` }}
              />
            </div>

            <ol className="mt-4 grid grid-cols-2 gap-2 text-xs sm:grid-cols-4">
              {PROCESSING_STEPS.map((step, index) => {
                const isDone = activeStageIndex > index || progress.stage === "complete";
                const isCurrent = activeStageIndex === index && processing;
                return (
                  <li
                    key={step.key}
                    className={`flex items-center gap-1.5 ${
                      isDone
                        ? "font-medium text-emerald-700"
                        : isCurrent
                          ? "font-semibold text-accent"
                          : "text-ink-muted"
                    }`}
                  >
                    <CheckCircle2
                      className={`h-3.5 w-3.5 shrink-0 ${isDone || isCurrent ? "opacity-100" : "opacity-35"}`}
                    />
                    <span className="truncate">{step.label}</span>
                  </li>
                );
              })}
            </ol>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-line pt-5">
          <p className="text-xs text-ink-muted">
            Extracted text stays saved locally in your browser workspace.
          </p>
          <button
            type="submit"
            disabled={!selectedFile || processing}
            className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-lg bg-accent px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-50 whitespace-nowrap shrink-0"
          >
            {processing && <Loader2 className="h-4 w-4 animate-spin" />}
            <span>{processing ? "Processing PDF..." : "Process & Add Textbook"}</span>
          </button>
        </div>

        {lastUploadedId && !processing && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50/70 px-4 py-3 text-sm text-emerald-900">
            <span className="flex items-center gap-2 font-medium">
              <CheckCircle2 className="h-4 w-4 text-emerald-700 shrink-0" />
              Textbook indexed and added to your library.
            </span>
            <Link
              to={`/questions?textbookId=${encodeURIComponent(lastUploadedId)}`}
              className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-900 underline underline-offset-4 hover:text-emerald-700"
            >
              <span>Generate questions</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        )}
      </form>

      {/* Processing Guide Side Panel */}
      <aside className="space-y-5 lg:col-span-5">
        <div className="rounded-2xl border border-line bg-surface p-6">
          <h2 className="font-display text-base font-semibold text-ink">
            What happens after upload
          </h2>
          <ol className="mt-4 space-y-4 text-sm">
            {[
              {
                num: "01.",
                title: "Client-side text extraction",
                body: "Every readable page is parsed inside your browser using PDF.js — no files wait in an external queue.",
              },
              {
                num: "02.",
                title: "Automatic chapter detection",
                body: "Chapter, unit, and module headings are grouped into structured page ranges for focused revision.",
              },
              {
                num: "03.",
                title: "Ready for AI workflows",
                body: "Jump straight into 2/5/10-mark Question Generation, the AI Tutor, or chapter-wise MCQ quizzes.",
              },
            ].map((item) => (
              <li key={item.num} className="flex gap-3">
                <span className="font-mono text-xs font-semibold text-violet-accent tabular-nums mt-0.5 shrink-0">
                  {item.num}
                </span>
                <div>
                  <div className="font-medium text-ink">{item.title}</div>
                  <p className="mt-0.5 text-xs leading-relaxed text-ink-secondary">{item.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>

        <div className="rounded-2xl border border-line bg-surface p-6">
          <div className="text-xs font-medium text-ink-muted">Upload guidelines</div>
          <ul className="mt-3 space-y-2 text-xs leading-relaxed text-ink-secondary">
            <li>• Use text-based PDFs (scanned image-only PDFs contain no selectable text).</li>
            <li>• Maximum file size is 25 MB; up to 120 pages are indexed per book.</li>
            <li>• Clear headings like “Chapter 1: …” give the sharpest section boundaries.</li>
          </ul>
        </div>
      </aside>
      </div>

      {/* Uploaded Library */}
      <section className="mt-10">
        <h2 className="font-display text-lg font-semibold text-ink">
          Uploaded library ({state.textbooks.length})
        </h2>

        {state.textbooks.length === 0 ? (
          <p className="mt-2 text-sm text-ink-muted">
            No textbooks uploaded yet. Once processed, each textbook&apos;s detected chapters and
            page ranges will appear here.
          </p>
        ) : (
          <div className="mt-4 overflow-hidden rounded-xl border border-line bg-surface divide-y divide-line">
            {state.textbooks.map((tb) => {
              const isExpanded = expandedBookId === tb.id;
              return (
                <div key={tb.id} className="p-5">
                  <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2.5">
                        <BookOpen className="h-4 w-4 shrink-0 text-accent" />
                        <h3 className="truncate font-display text-base font-semibold text-ink">
                          {tb.title}
                        </h3>
                      </div>
                      <div className="mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-ink-muted">
                        <span>{tb.subject}</span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">{tb.pageCount} pages</span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">{tb.wordCount.toLocaleString()} words</span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">{tb.chapters.length} chapters</span>
                        <span aria-hidden="true">·</span>
                        <span>{formatRelativeDate(tb.uploadedAt)}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => setExpandedBookId(isExpanded ? null : tb.id)}
                        aria-expanded={isExpanded}
                        className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-line-strong bg-surface px-3 py-1.5 text-xs font-medium text-ink hover:bg-canvas whitespace-nowrap"
                      >
                        <span>Chapters</span>
                        {isExpanded ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteTextbook(tb.id)}
                        aria-label={`Delete ${tb.title}`}
                        className="inline-flex h-[36px] w-[36px] items-center justify-center rounded-lg border border-line text-ink-muted transition-colors hover:text-red-700"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  {isExpanded && (
                    <div className="mt-4 border-t border-line pt-4">
                      <div className="divide-y divide-line">
                        {tb.chapters.map((chapter) => (
                          <div key={chapter.id} className="flex flex-col justify-between gap-2 py-3 sm:flex-row sm:items-start">
                            <div className="min-w-0 flex-1">
                              <div className="text-sm font-medium text-ink">{chapter.title}</div>
                              <p className="mt-0.5 line-clamp-2 text-xs leading-relaxed text-ink-muted">
                                {chapter.summaryPreview}
                              </p>
                            </div>
                            <div className="flex items-center gap-3 text-xs text-ink-muted font-mono tabular-nums shrink-0">
                              <span>
                                pp. {chapter.pageStart}–{chapter.pageEnd}
                              </span>
                              <span aria-hidden="true">·</span>
                              <span>{chapter.wordCount.toLocaleString()} w</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>
    </AppShell>
  );
}
