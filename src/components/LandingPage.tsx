import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, BookOpen, CheckCircle2, FileQuestion, Menu, MessageSquareText, X } from "lucide-react";
import { SafeImage } from "./SafeImage";

const HERO_IMAGE = "/src/assets/images/hero_studymate_desk_1797685372030.jpg";
const FEATURE_IMAGE = "/src/assets/images/feature_concept_study_1797685372329.jpg";

const TESTIMONIALS = [
  {
    name: "Maya Krishnan",
    role: "Second-Year Biochemistry Student",
    school: "University of Leeds",
    avatar: "/src/assets/images/avatar_student_maya_1797685372174.jpg",
    quote:
      "I used to rewrite whole chapters without retaining the mechanisms. Breaking each topic into 2-, 5-, and 10-mark answers with plain-language explanations cut my revision time nearly in half before finals.",
    outcome: "Moved from C+ to A- across three core modules",
  },
  {
    name: "Daniel Okafor",
    role: "MD Candidate, Year 2",
    school: "University of Toronto",
    avatar: "/src/assets/images/avatar_student_daniel_1797685373024.jpg",
    quote:
      "Every explanation cites the exact page in my PDF, so when a concept feels unfamiliar I can verify the diagram immediately instead of guessing where a summary came from.",
    outcome: "84% average on chapter-wise mock quizzes",
  },
  {
    name: "Mei-Ling Zhou",
    role: "Electrical Engineering Senior",
    school: "National University of Singapore",
    avatar: "/src/assets/images/avatar_student_priya_1797685373798.jpg",
    quote:
      "The real-life examples next to formal derivations finally made control theory click. I upload each week's lecture reader before tutorial and walk in with targeted practice questions done.",
    outcome: "Finished 12 chapters of exam prep in two weeks",
  },
];

const WORKFLOW_STEPS = [
  {
    number: "01.",
    title: "Upload your textbook PDF",
    description:
      "Drag in a lecture reader or textbook chapter. Pages, word counts, and chapter boundaries are indexed directly in your browser.",
  },
  {
    number: "02.",
    title: "Generate weighted questions",
    description:
      "Choose a chapter and request 2-mark recall prompts, 5-mark structured explanations, or 10-mark analytical questions ranked by priority.",
  },
  {
    number: "03.",
    title: "Study answers in layers",
    description:
      "Read the exam-ready answer alongside a plain-language breakdown, a real-life example, essential keywords, and the exact page reference.",
  },
  {
    number: "04.",
    title: "Verify with tutor & quizzes",
    description:
      "Ask follow-up questions in the grounded AI Tutor, then test retention with chapter-wise multiple-choice quizzes and live score tracking.",
  },
];

export function LandingPage() {
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  return (
    <div className="min-h-screen bg-surface text-ink">
      {/* Top Bar Contract: Brand | 4 concise links | 1 primary CTA */}
      <header className="sticky top-0 z-30 border-b border-line bg-surface/95 backdrop-blur-sm">
        <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between gap-8 px-4 sm:px-8">
          <Link
            to="/"
            className="font-display text-lg font-bold tracking-tight text-ink whitespace-nowrap shrink-0"
          >
            StudyMate AI
          </Link>

          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-ink-secondary"
          >
            <a
              href="#features"
              className="transition-colors hover:text-ink whitespace-nowrap shrink-0"
            >
              Features
            </a>
            <a
              href="#how-it-works"
              className="transition-colors hover:text-ink whitespace-nowrap shrink-0"
            >
              How it works
            </a>
            <a
              href="#testimonials"
              className="transition-colors hover:text-ink whitespace-nowrap shrink-0"
            >
              Students
            </a>
            <Link
              to="/dashboard"
              className="transition-colors hover:text-ink whitespace-nowrap shrink-0"
            >
              Dashboard
            </Link>
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            <Link
              to="/upload"
              className="hidden sm:inline-flex min-h-[38px] items-center justify-center rounded-lg bg-accent px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-accent-hover whitespace-nowrap shrink-0"
            >
              Upload Textbook
            </Link>
            <button
              type="button"
              onClick={() => setMobileNavOpen((open) => !open)}
              aria-label={mobileNavOpen ? "Close navigation menu" : "Open navigation menu"}
              aria-expanded={mobileNavOpen}
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-line text-ink-secondary hover:bg-canvas md:hidden"
            >
              {mobileNavOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {mobileNavOpen && (
          <div className="border-t border-line bg-surface px-4 py-4 md:hidden">
            <div className="flex flex-col space-y-2 text-sm font-medium text-ink-secondary">
              <a
                href="#features"
                onClick={() => setMobileNavOpen(false)}
                className="rounded-lg px-3 py-2.5 hover:bg-canvas hover:text-ink"
              >
                Features
              </a>
              <a
                href="#how-it-works"
                onClick={() => setMobileNavOpen(false)}
                className="rounded-lg px-3 py-2.5 hover:bg-canvas hover:text-ink"
              >
                How it works
              </a>
              <a
                href="#testimonials"
                onClick={() => setMobileNavOpen(false)}
                className="rounded-lg px-3 py-2.5 hover:bg-canvas hover:text-ink"
              >
                Students
              </a>
              <Link
                to="/dashboard"
                onClick={() => setMobileNavOpen(false)}
                className="rounded-lg px-3 py-2.5 hover:bg-canvas hover:text-ink"
              >
                Dashboard
              </Link>
              <Link
                to="/upload"
                onClick={() => setMobileNavOpen(false)}
                className="mt-2 inline-flex min-h-[44px] items-center justify-center rounded-lg bg-accent px-4 py-2.5 text-sm font-medium text-white hover:bg-accent-hover"
              >
                Upload Textbook
              </Link>
            </div>
          </div>
        )}
      </header>

      <main>
        {/* Hero Split */}
        <section className="border-b border-line bg-gradient-to-b from-white via-white to-canvas">
          <div className="mx-auto grid max-w-[1200px] items-stretch gap-10 px-4 py-14 sm:px-8 sm:py-20 lg:grid-cols-12 lg:gap-12">
            <div className="flex flex-col justify-center lg:col-span-6">
              <p className="text-sm font-medium text-violet-accent">
                Textbook-grounded exam preparation
              </p>
              <h1
                className="mt-4 font-display font-bold tracking-tight text-ink text-balance"
                style={{ fontSize: "clamp(2.25rem, 4.2vw, 3.6rem)", lineHeight: 1.08 }}
              >
                Don&apos;t just study more. Understand better.
              </h1>
              <p className="mt-5 max-w-xl text-base leading-relaxed text-ink-secondary sm:text-lg">
                Turn your PDF textbooks into structured 2-, 5-, and 10-mark exam questions,
                plain-language explanations, real-life examples, and chapter-wise quizzes — all
                grounded directly in the pages you upload.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <Link
                  to="/upload"
                  className="inline-flex min-h-[46px] items-center gap-2 rounded-lg bg-accent px-6 py-2.5 text-sm font-medium text-white transition-colors hover:bg-accent-hover whitespace-nowrap shrink-0"
                >
                  <span>Upload Textbook</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/dashboard"
                  className="inline-flex min-h-[46px] items-center justify-center rounded-lg border border-line-strong bg-surface px-6 py-2.5 text-sm font-medium text-ink transition-colors hover:bg-canvas whitespace-nowrap shrink-0"
                >
                  Open Student Dashboard
                </Link>
              </div>

              <div className="mt-8 flex flex-col gap-1 text-xs text-ink-muted sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-3">
                <span>Supports PDF textbooks up to 25 MB</span>
                <span aria-hidden="true" className="hidden sm:inline">·</span>
                <span>Exact page citations</span>
                <span aria-hidden="true" className="hidden sm:inline">·</span>
                <span>Grounded answers only</span>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="h-full overflow-hidden rounded-2xl border border-line bg-canvas">
                <SafeImage
                  src={HERO_IMAGE}
                  alt="Minimalist university study desk with an open textbook, notebook diagrams, and a laptop in morning window light"
                  className="h-full w-full object-cover aspect-[4/3] lg:aspect-auto"
                  fallbackLabel="StudyMate AI study workspace"
                />
              </div>
            </div>
          </div>

          {/* Grounded 4-column capability strip below split */}
          <div className="mx-auto max-w-[1200px] border-t border-line px-4 sm:px-8">
            <div className="grid grid-cols-2 divide-y divide-line sm:grid-cols-4 sm:divide-x sm:divide-y-0">
              {[
                { value: "2 / 5 / 10", label: "Mark-weighted questions" },
                { value: "5 Layers", label: "Structured answer format" },
                { value: "Page-Cited", label: "Grounded tutor responses" },
                { value: "Live Score", label: "Chapter-wise MCQ revision" },
              ].map((stat) => (
                <div key={stat.label} className="px-4 py-6 sm:px-6">
                  <div className="font-display text-xl font-bold tracking-tight text-ink tabular-nums">
                    {stat.value}
                  </div>
                  <div className="mt-1 text-xs text-ink-muted">{stat.label}</div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Features Asymmetric Bento */}
        <section id="features" className="mx-auto max-w-[1200px] px-4 py-20 sm:px-8">
          <div className="max-w-2xl">
            <p className="text-sm font-medium text-accent">Built for genuine comprehension</p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-ink text-balance sm:text-4xl">
              Every study workflow tied back to your own pages.
            </h2>
            <p className="mt-3 text-base leading-relaxed text-ink-secondary">
              Instead of copying notes into scattered tools, StudyMate AI keeps your textbooks,
              practice questions, tutoring conversations, and quiz scores organized by chapter.
            </p>
          </div>

          <div className="mt-12 grid gap-6 lg:grid-cols-12">
            {/* Large Primary Feature Card */}
            <div className="overflow-hidden rounded-2xl border border-line bg-surface lg:col-span-7">
              <div className="grid h-full sm:grid-cols-12">
                <div className="flex flex-col justify-between p-7 sm:col-span-6">
                  <div>
                    <div className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-accent-soft text-accent">
                      <BookOpen className="h-5 w-5" strokeWidth={1.75} />
                    </div>
                    <h3 className="mt-5 font-display text-xl font-semibold tracking-tight text-ink">
                      Five-layer Answer Learning
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
                      Move past rote memorization. Every generated question unfolds into five clear
                      sections tailored for both conceptual clarity and exam scoring.
                    </p>
                  </div>
                  <ul className="mt-6 space-y-2 text-sm text-ink">
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 text-accent shrink-0" />
                      <span>Exam-ready structured answer</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 text-accent shrink-0" />
                      <span>Explain like I&apos;m 10 breakdown</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 text-accent shrink-0" />
                      <span>Real-life example &amp; essential keywords</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 text-accent shrink-0" />
                      <span>Exact textbook page reference</span>
                    </li>
                  </ul>
                </div>
                <div className="sm:col-span-6">
                  <SafeImage
                    src={FEATURE_IMAGE}
                    alt="Open science textbook with handwritten margin annotations, index cards, glasses, and indigo fountain pen"
                    className="h-full w-full object-cover aspect-[4/3] sm:aspect-auto"
                    fallbackLabel="Layered study explanations"
                  />
                </div>
              </div>
            </div>

            {/* Right Stack of 2 Focused Cards */}
            <div className="flex flex-col gap-6 lg:col-span-5">
              <div className="flex-1 rounded-2xl border border-line bg-surface p-7">
                <div className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-violet-soft text-violet-accent">
                  <FileQuestion className="h-5 w-5" strokeWidth={1.75} />
                </div>
                <h3 className="mt-4 font-display text-lg font-semibold tracking-tight text-ink">
                  Mark-Weighted Question Generator
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
                  Select a specific chapter and choose your exact mix of 2-mark definitions,
                  5-mark explanations, and 10-mark analytical questions with priority indicators.
                </p>
                <div className="mt-5 flex items-center gap-2 text-xs text-ink-muted font-mono tabular-nums">
                  <span>2-mark recall</span>
                  <span aria-hidden="true">·</span>
                  <span>5-mark concept</span>
                  <span aria-hidden="true">·</span>
                  <span>10-mark synthesis</span>
                </div>
              </div>

              <div className="flex-1 rounded-2xl border border-line bg-surface p-7">
                <div className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-accent-soft text-accent">
                  <MessageSquareText className="h-5 w-5" strokeWidth={1.75} />
                </div>
                <h3 className="mt-4 font-display text-lg font-semibold tracking-tight text-ink">
                  Textbook-Grounded AI Tutor
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
                  Ask clarifying questions while studying any chapter. Responses stay anchored in
                  your uploaded text and point you directly back to the relevant page.
                </p>
                <div className="mt-5">
                  <Link
                    to="/tutor"
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-accent transition-colors hover:text-accent-hover"
                  >
                    <span>Open AI Tutor</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section id="how-it-works" className="border-y border-line bg-canvas py-20">
          <div className="mx-auto max-w-[1200px] px-4 sm:px-8">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div className="max-w-xl">
                <p className="text-sm font-medium text-accent">How it works</p>
                <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-ink text-balance">
                  From dense PDF to active revision in four clear steps.
                </h2>
              </div>
              <Link
                to="/upload"
                className="inline-flex items-center gap-1.5 text-sm font-medium text-accent hover:text-accent-hover whitespace-nowrap shrink-0"
              >
                <span>Start with a PDF</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
              {WORKFLOW_STEPS.map((step) => (
                <div key={step.number} className="border-t border-line-strong pt-6">
                  <span className="font-mono text-sm font-semibold text-violet-accent tabular-nums">
                    {step.number}
                  </span>
                  <h3 className="mt-3 font-display text-lg font-semibold tracking-tight text-ink">
                    {step.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
                    {step.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Student Testimonials */}
        <section id="testimonials" className="mx-auto max-w-[1200px] px-4 py-20 sm:px-8">
          <div className="max-w-2xl">
            <p className="text-sm font-medium text-accent">Student outcomes</p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-ink text-balance">
              Built around how students actually prepare for exams.
            </h2>
          </div>

          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {TESTIMONIALS.map((item) => (
              <article
                key={item.name}
                className="flex flex-col justify-between rounded-2xl border border-line bg-surface p-7"
              >
                <div>
                  <p className="text-sm leading-relaxed text-ink">
                    &ldquo;{item.quote}&rdquo;
                  </p>
                  <p className="mt-4 text-xs font-medium text-violet-accent">
                    {item.outcome}
                  </p>
                </div>

                <div className="mt-6 flex items-center gap-3 border-t border-line pt-5">
                  <SafeImage
                    src={item.avatar}
                    alt={`Portrait of ${item.name}`}
                    className="h-11 w-11 rounded-full object-cover object-top shrink-0"
                    fallbackLabel={item.name[0]}
                  />
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-ink">{item.name}</div>
                    <div className="text-xs text-ink-secondary">{item.role}</div>
                    <div className="text-xs text-ink-muted">{item.school}</div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* Bottom Conversion Band */}
        <section className="border-t border-line bg-gradient-to-br from-indigo-950 via-indigo-900 to-violet-950 text-white">
          <div className="mx-auto flex max-w-[1200px] flex-col items-start justify-between gap-8 px-4 py-16 sm:flex-row sm:items-center sm:px-8">
            <div className="max-w-xl">
              <h2 className="font-display text-2xl font-bold tracking-tight text-balance sm:text-3xl">
                Bring your first textbook chapter and start building deeper mastery today.
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-indigo-100/90 sm:text-base">
                Your workspace starts clean — upload any PDF to extract chapters, generate exam
                questions, and track your real revision progress.
              </p>
            </div>
            <Link
              to="/upload"
              className="inline-flex min-h-[46px] items-center gap-2 rounded-lg bg-white px-6 py-2.5 text-sm font-semibold text-indigo-950 transition-colors hover:bg-indigo-50 whitespace-nowrap shrink-0"
            >
              <span>Upload Textbook</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </section>
      </main>

      {/* Quiet Footer */}
      <footer className="border-t border-line bg-surface">
        <div className="mx-auto flex max-w-[1200px] flex-col items-start justify-between gap-6 px-4 py-10 sm:flex-row sm:items-center sm:px-8">
          <div>
            <div className="font-display text-base font-bold text-ink">StudyMate AI</div>
            <p className="mt-1 text-xs text-ink-muted">
              Don&apos;t just study more. Understand better.
            </p>
          </div>
          <nav aria-label="Footer navigation" className="flex flex-wrap items-center gap-6 text-xs font-medium text-ink-secondary">
            <Link to="/dashboard" className="hover:text-ink">Dashboard</Link>
            <Link to="/upload" className="hover:text-ink">Upload Textbook</Link>
            <Link to="/questions" className="hover:text-ink">Question Generator</Link>
            <Link to="/tutor" className="hover:text-ink">AI Tutor</Link>
            <Link to="/quiz" className="hover:text-ink">Quiz &amp; Revision</Link>
          </nav>
          <p className="text-xs text-ink-muted">© {new Date().getFullYear()} StudyMate AI</p>
        </div>
      </footer>
    </div>
  );
}
