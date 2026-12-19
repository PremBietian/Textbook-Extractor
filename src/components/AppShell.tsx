import { useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import {
  BookOpenCheck,
  CheckSquare,
  FileQuestion,
  LayoutDashboard,
  Menu,
  MessageSquareText,
  Upload,
  X,
} from "lucide-react";
import { useStudy } from "../context/StudyContext";

interface AppShellProps {
  title: string;
  breadcrumb?: string;
  actionLabel?: string;
  actionTo?: string;
  children: React.ReactNode;
}

const NAV_ITEMS = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/upload", label: "Upload Textbook", icon: Upload },
  { to: "/questions", label: "Question Generator", icon: FileQuestion },
  { to: "/learn", label: "Answer Learning", icon: BookOpenCheck },
  { to: "/tutor", label: "AI Tutor", icon: MessageSquareText },
  { to: "/quiz", label: "Quiz & Revision", icon: CheckSquare },
];

export function AppShell({
  title,
  breadcrumb,
  actionLabel = "Upload Textbook",
  actionTo = "/upload",
  children,
}: AppShellProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();
  const { state } = useStudy();

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const navContent = (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center justify-between border-b border-line px-6">
        <Link
          to="/"
          className="font-display text-lg font-bold tracking-tight text-ink whitespace-nowrap shrink-0"
        >
          StudyMate AI
        </Link>
        <button
          type="button"
          onClick={() => setMobileMenuOpen(false)}
          aria-label="Close navigation menu"
          className="rounded-lg p-1.5 text-ink-secondary hover:bg-canvas hover:text-ink lg:hidden"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav aria-label="Workspace navigation" className="flex-1 space-y-1 px-3 py-5">
        {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `flex min-h-[42px] items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors whitespace-nowrap ${
                isActive
                  ? "bg-accent-soft text-accent"
                  : "text-ink-secondary hover:bg-canvas hover:text-ink"
              }`
            }
          >
            <Icon className="h-4 w-4 shrink-0" strokeWidth={1.85} />
            <span className="truncate">{label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="border-t border-line px-5 py-4">
        <div className="flex items-center justify-between text-xs text-ink-muted">
          <span className="truncate font-medium text-ink">{state.studentName}</span>
          <span className="font-mono tabular-nums shrink-0">
            {state.textbooks.length} {state.textbooks.length === 1 ? "book" : "books"}
          </span>
        </div>
        <Link
          to="/"
          className="mt-2 inline-block text-xs font-medium text-ink-muted transition-colors hover:text-accent"
        >
          Back to Overview
        </Link>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-canvas text-ink">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 border-r border-line bg-surface lg:block">
        {navContent}
      </aside>

      {/* Mobile drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div
            aria-hidden="true"
            onClick={() => setMobileMenuOpen(false)}
            className="fixed inset-0 bg-ink/30 backdrop-blur-[1px]"
          />
          <aside className="fixed inset-y-0 left-0 z-50 w-72 max-w-[85vw] border-r border-line bg-surface shadow-xl">
            {navContent}
          </aside>
        </div>
      )}

      {/* Main area */}
      <div className="flex min-h-screen flex-col lg:pl-64">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-4 border-b border-line bg-surface/95 px-4 backdrop-blur-sm sm:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="flex h-10 w-10 items-center justify-center rounded-lg border border-line text-ink-secondary hover:bg-canvas hover:text-ink lg:hidden shrink-0"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="min-w-0">
              <div className="flex items-center gap-2 text-xs text-ink-muted">
                <span>Workspace</span>
                <span aria-hidden="true">/</span>
                <span className="truncate font-medium text-ink">{breadcrumb || title}</span>
              </div>
            </div>
          </div>

          {actionLabel && actionTo && location.pathname !== actionTo && (
            <Link
              to={actionTo}
              className="hidden sm:inline-flex min-h-[38px] items-center gap-2 rounded-lg bg-accent px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-accent-hover whitespace-nowrap shrink-0"
            >
              <Upload className="h-3.5 w-3.5" strokeWidth={2} />
              <span>{actionLabel}</span>
            </Link>
          )}
        </header>

        <main className="mx-auto w-full max-w-[1200px] flex-1 px-4 py-6 sm:px-8 sm:py-8 animate-fade-up">
          {children}
        </main>
      </div>
    </div>
  );
}
