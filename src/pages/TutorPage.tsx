import { useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Loader2, MessageSquareText, Send, Trash2 } from "lucide-react";
import { AppShell } from "../components/AppShell";
import { EmptyState } from "../components/EmptyState";
import { ErrorBanner } from "../components/ErrorBanner";
import { useStudy } from "../context/StudyContext";
import { askAiTutor } from "../services/aiService";
import type { ChatMessage } from "../types/study";
import { buildChapterContext } from "../utils/pdfUtils";
import { validateChatMessage } from "../utils/validation";

export function TutorPage() {
  const [searchParams] = useSearchParams();
  const { state, appendChatMessage, clearChatThread, getThreadForTextbook } = useStudy();

  const initialTextbookId = searchParams.get("textbookId") || state.textbooks[0]?.id || "";
  const [selectedTextbookId, setSelectedTextbookId] = useState(initialTextbookId);
  const selectedTextbook = useMemo(
    () => state.textbooks.find((tb) => tb.id === selectedTextbookId) || state.textbooks[0] || null,
    [state.textbooks, selectedTextbookId],
  );

  const [selectedChapterId, setSelectedChapterId] = useState<string>("all");
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const endRef = useRef<HTMLDivElement | null>(null);

  const activeThread = selectedTextbook ? getThreadForTextbook(selectedTextbook.id) : undefined;
  const messages = activeThread?.messages || [];

  const activeChapter = useMemo(() => {
    if (!selectedTextbook || selectedChapterId === "all") return null;
    return selectedTextbook.chapters.find((c) => c.id === selectedChapterId) || null;
  }, [selectedTextbook, selectedChapterId]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length, sending]);

  const sendQuestion = async (textToSend: string) => {
    setError(null);
    if (!selectedTextbook) {
      setError("Upload a textbook before starting a tutoring conversation.");
      return;
    }

    const validation = validateChatMessage(textToSend);
    if (!validation.valid) {
      setError(validation.error || "Please enter a question.");
      return;
    }

    const userMsg: ChatMessage = {
      id: `msg-u-${Date.now()}`,
      role: "user",
      content: textToSend.trim(),
      createdAt: new Date().toISOString(),
    };

    const nextHistory = [...messages, userMsg];
    appendChatMessage(selectedTextbook.id, activeChapter?.id || null, userMsg);
    setInput("");
    setSending(true);

    const pageStart = activeChapter ? activeChapter.pageStart : 1;
    const pageEnd = activeChapter ? activeChapter.pageEnd : selectedTextbook.pageCount;
    const contextText = buildChapterContext(selectedTextbook.pages, pageStart, pageEnd, 22000);

    try {
      const replyText = await askAiTutor({
        textbookTitle: selectedTextbook.title,
        chapterTitle: activeChapter?.title,
        contextText,
        messages: nextHistory.slice(-10),
      });

      const assistantMsg: ChatMessage = {
        id: `msg-a-${Date.now()}`,
        role: "assistant",
        content: replyText,
        createdAt: new Date().toISOString(),
      };
      appendChatMessage(selectedTextbook.id, activeChapter?.id || null, assistantMsg);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "The AI Tutor could not answer right now. Please try again.",
      );
    } finally {
      setSending(false);
    }
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    void sendQuestion(input);
  };

  const suggestions = activeChapter
    ? [
        `Summarize the key ideas in ${activeChapter.title}.`,
        `Explain the hardest concept from ${activeChapter.title} in simple terms.`,
        `What exam questions are most likely from pages ${activeChapter.pageStart}–${activeChapter.pageEnd}?`,
      ]
    : selectedTextbook
      ? [
          `Give me an overview of ${selectedTextbook.title}.`,
          `Which concepts should I prioritize first in this textbook?`,
          `Create a quick 3-point revision checklist from the opening pages.`,
        ]
      : [];

  return (
    <AppShell title="AI Tutor" breadcrumb="AI Tutor">
      <div className="max-w-3xl">
        <h1 className="font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl">
          AI Tutor
        </h1>
        <p className="mt-1.5 text-sm leading-relaxed text-ink-secondary">
          Ask clarifying questions grounded in your uploaded textbook chapters. Every response
          checks your PDF text and cites page numbers when available.
        </p>
      </div>

      {state.textbooks.length === 0 ? (
        <div className="mt-8">
          <EmptyState
            icon={MessageSquareText}
            title="Upload a textbook to start tutoring"
            description="Once your PDF is uploaded, you can select any chapter and ask targeted questions directly against its pages."
            primaryActionLabel="Upload Textbook"
            primaryActionTo="/upload"
          />
        </div>
      ) : (
        <div className="mt-7 grid gap-6 lg:grid-cols-12">
          {/* Context Sidebar */}
          <aside className="space-y-4 lg:col-span-4">
            <div className="rounded-2xl border border-line bg-surface p-5 space-y-4">
              <div>
                <label htmlFor="tutor-book" className="block text-xs font-medium text-ink">
                  Active textbook
                </label>
                <select
                  id="tutor-book"
                  value={selectedTextbook?.id || ""}
                  onChange={(e) => {
                    setSelectedTextbookId(e.target.value);
                    setSelectedChapterId("all");
                  }}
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
                <label htmlFor="tutor-chapter" className="block text-xs font-medium text-ink">
                  Chapter scope
                </label>
                <select
                  id="tutor-chapter"
                  value={selectedChapterId}
                  onChange={(e) => setSelectedChapterId(e.target.value)}
                  className="mt-1.5 min-h-[42px] w-full rounded-lg border border-line-strong bg-surface px-3 py-2 text-sm text-ink focus:border-accent focus:outline-none"
                >
                  <option value="all">Full textbook (opening pages indexed)</option>
                  {selectedTextbook?.chapters.map((ch) => (
                    <option key={ch.id} value={ch.id}>
                      {ch.title} (pp. {ch.pageStart}–{ch.pageEnd})
                    </option>
                  ))}
                </select>
              </div>

              {messages.length > 0 && selectedTextbook && (
                <button
                  type="button"
                  onClick={() => clearChatThread(selectedTextbook.id)}
                  className="inline-flex min-h-[38px] w-full items-center justify-center gap-1.5 rounded-lg border border-line-strong bg-surface px-3 py-1.5 text-xs font-medium text-ink-secondary transition-colors hover:text-red-700"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Clear conversation</span>
                </button>
              )}
            </div>

            {suggestions.length > 0 && (
              <div className="rounded-2xl border border-line bg-surface p-5">
                <div className="text-xs font-semibold text-ink">Suggested prompts</div>
                <div className="mt-3 space-y-2">
                  {suggestions.map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      disabled={sending}
                      onClick={() => void sendQuestion(prompt)}
                      className="w-full rounded-lg border border-line bg-canvas/70 px-3.5 py-2.5 text-left text-xs leading-relaxed text-ink transition-colors hover:border-accent/40 hover:bg-accent-soft/50 disabled:opacity-50"
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </aside>

          {/* Chat Surface */}
          <section className="flex min-h-[540px] flex-col overflow-hidden rounded-2xl border border-line bg-surface lg:col-span-8">
            <div className="flex items-center justify-between border-b border-line px-5 py-3.5">
              <div className="min-w-0">
                <div className="truncate text-sm font-semibold text-ink">
                  {selectedTextbook?.title}
                </div>
                <div className="truncate text-xs text-ink-muted">
                  {activeChapter
                    ? `${activeChapter.title} · pp. ${activeChapter.pageStart}–${activeChapter.pageEnd}`
                    : `${selectedTextbook?.pageCount || 0} pages indexed`}
                </div>
              </div>
            </div>

            <div className="flex-1 space-y-5 overflow-y-auto px-5 py-6">
              {messages.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center py-10 text-center">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-accent-soft text-accent">
                    <MessageSquareText className="h-5 w-5" />
                  </div>
                  <h2 className="mt-4 font-display text-base font-semibold text-ink">
                    Ask anything about this textbook
                  </h2>
                  <p className="mt-1.5 max-w-sm text-xs leading-relaxed text-ink-secondary">
                    Start with a concept you find confusing, request a simpler analogy, or ask for
                    a summary grounded in the selected chapter.
                  </p>
                </div>
              ) : (
                messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
                  >
                    <div
                      className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
                        msg.role === "user"
                          ? "bg-accent text-white"
                          : "border border-line bg-canvas text-ink"
                      }`}
                    >
                      {msg.content}
                    </div>
                  </div>
                ))
              )}

              {sending && (
                <div className="flex justify-start">
                  <div className="inline-flex items-center gap-2 rounded-2xl border border-line bg-canvas px-4 py-3 text-xs text-ink-secondary">
                    <Loader2 className="h-3.5 w-3.5 animate-spin text-accent" />
                    <span>Reading chapter pages and drafting reply...</span>
                  </div>
                </div>
              )}

              <div ref={endRef} />
            </div>

            {error && (
              <div className="px-5 pb-3">
                <ErrorBanner message={error} onDismiss={() => setError(null)} />
              </div>
            )}

            <form
              onSubmit={handleSubmit}
              className="flex items-end gap-3 border-t border-line bg-canvas/50 p-4"
            >
              <label htmlFor="tutor-message-input" className="sr-only">
                Ask a question about your textbook
              </label>
              <textarea
                id="tutor-message-input"
                rows={2}
                value={input}
                disabled={sending}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    void sendQuestion(input);
                  }
                }}
                placeholder="Ask a question about this chapter..."
                className="flex-1 resize-none rounded-lg border border-line-strong bg-surface px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-muted/70 focus:border-accent focus:outline-none disabled:bg-canvas"
              />
              <button
                type="submit"
                disabled={sending || !input.trim()}
                aria-label="Send question"
                className="inline-flex h-[44px] items-center justify-center gap-2 rounded-lg bg-accent px-4 text-sm font-medium text-white transition-colors hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-50 shrink-0"
              >
                <Send className="h-4 w-4" />
                <span className="hidden sm:inline">Send</span>
              </button>
            </form>
          </section>
        </div>
      )}
    </AppShell>
  );
}
