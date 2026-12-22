import { useEffect, useRef } from 'react';
import {
  ArrowUp,
  Bookmark,
  Clock,
  DollarSign,
  Lightbulb,
  Users,
  X,
} from 'lucide-react';
import { ProblemItem } from '../types/problem';
import { formatRelativeDate } from '../utils/filters';

interface ProblemDrawerProps {
  problem: ProblemItem | null;
  isSaved: boolean;
  isUpvoted: boolean;
  onClose: () => void;
  onToggleSave: (id: string) => void;
  onToggleUpvote: (id: string) => void;
}

export function ProblemDrawer({
  problem,
  isSaved,
  isUpvoted,
  onClose,
  onToggleSave,
  onToggleUpvote,
}: ProblemDrawerProps) {
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!problem) return;

    closeButtonRef.current?.focus();

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [problem, onClose]);

  if (!problem) return null;

  const displayUpvotes = problem.upvotes + (isUpvoted ? 1 : 0);

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-labelledby="drawer-problem-title"
    >
      {/* Backdrop */}
      <div
        className="animate-fade-in fixed inset-0 bg-[#09090B]/75 backdrop-blur-[2px]"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Drawer panel: structured with hairline dividers, zero nested card-in-card clutter */}
      <aside className="animate-drawer-in relative z-10 flex h-full w-full max-w-2xl flex-col border-l border-[var(--border)] bg-[#0F0F12] shadow-drawer">
        {/* Top bar */}
        <div className="flex items-center justify-between gap-4 border-b border-[var(--border)] px-6 py-4">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="font-semibold text-[var(--ink)]">{problem.niche}</span>
            <span className="text-[#52525B]" aria-hidden="true">
              /
            </span>
            <span className="text-[var(--muted)]">{problem.source}</span>
            <span className="text-[#52525B]" aria-hidden="true">
              /
            </span>
            <span className="text-[var(--muted)]">{formatRelativeDate(problem.createdAt)}</span>
          </div>

          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label="Close problem details"
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--surface)] text-[var(--muted)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--ink)]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Scrollable body */}
        <div className="custom-scrollbar flex-1 overflow-y-auto px-6 py-7">
          <div>
            <h2
              id="drawer-problem-title"
              className="text-xl font-semibold leading-snug tracking-[-0.02em] text-[var(--ink)] sm:text-2xl"
            >
              {problem.title}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[var(--muted)] sm:text-[15px]">
              {problem.summary}
            </p>
          </div>

          {/* Open hairline key metrics strip (shared edges, no nested rounded boxes) */}
          <dl className="mt-6 grid grid-cols-1 gap-4 border-y border-[var(--border)] py-4 sm:grid-cols-3">
            <div>
              <dt className="text-xs font-medium text-[var(--muted)]">Severity score</dt>
              <dd className="mt-1 flex items-baseline gap-2">
                <span className="tabular-nums text-lg font-semibold text-[var(--ink)]">
                  {problem.severity}/10
                </span>
                <span className="text-xs font-medium text-[#C7D2FE]">
                  {problem.severity >= 8
                    ? 'Critical'
                    : problem.severity >= 5
                      ? 'Moderate'
                      : 'Minor'}
                </span>
              </dd>
            </div>

            <div>
              <dt className="flex items-center gap-1.5 text-xs font-medium text-[var(--muted)]">
                <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Build scope</span>
              </dt>
              <dd className="mt-1 text-sm font-semibold text-[var(--ink)]">
                {problem.difficulty}
              </dd>
            </div>

            <div>
              <dt className="flex items-center gap-1.5 text-xs font-medium text-[var(--muted)]">
                <DollarSign className="h-3.5 w-3.5 text-[var(--signal)]" aria-hidden="true" />
                <span>Monetization</span>
              </dt>
              <dd
                className={`mt-1 text-sm font-semibold ${
                  problem.monetization === 'High (B2B/SaaS)'
                    ? 'text-[#6EE7B7]'
                    : 'text-[var(--ink)]'
                }`}
              >
                {problem.monetization}
              </dd>
            </div>
          </dl>

          {/* Breakdown */}
          <section aria-labelledby="section-breakdown" className="mt-7 space-y-5">
            <div>
              <h3 id="section-breakdown" className="text-sm font-semibold text-[var(--ink)]">
                Problem breakdown
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#E4E4E7]">
                {problem.fullDescription}
              </p>
            </div>

            <div>
              <h4 className="text-sm font-semibold text-[var(--ink)]">Why it matters</h4>
              <p className="mt-1.5 text-sm leading-relaxed text-[#D4D4D8]">
                {problem.whyItMatters}
              </p>
            </div>
          </section>

          {/* Evidence quote with hanging punctuation (Rule 17) */}
          <section
            aria-labelledby="section-evidence"
            className="mt-7 border-t border-[var(--border)] pt-6"
          >
            <h3 id="section-evidence" className="text-sm font-semibold text-[var(--ink)]">
              Evidence quote
            </h3>
            <blockquote className="mt-3 pl-3">
              <p className="text-[15px] italic leading-relaxed text-[var(--ink)]">
                “{problem.evidenceQuote}”
              </p>
              <footer className="mt-2.5 text-xs text-[var(--muted)]">
                Simulated sample — {problem.evidenceSource}
              </footer>
            </blockquote>
          </section>

          {/* Target audience & Willingness to pay */}
          <section className="mt-7 grid grid-cols-1 gap-6 border-t border-[var(--border)] pt-6 sm:grid-cols-2">
            <div>
              <h3 className="flex items-center gap-1.5 text-sm font-semibold text-[var(--ink)]">
                <Users className="h-4 w-4 text-[var(--muted)]" aria-hidden="true" />
                <span>Target audience</span>
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#E4E4E7]">
                {problem.targetAudience}
              </p>
            </div>

            <div>
              <h3 className="flex items-center gap-1.5 text-sm font-semibold text-[var(--ink)]">
                <DollarSign className="h-4 w-4 text-[var(--signal)]" aria-hidden="true" />
                <span>Willingness to pay</span>
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#E4E4E7]">
                {problem.willingnessToPay}
              </p>
            </div>
          </section>

          {/* Suggested MVP angle — single focused tinted surface */}
          <section
            aria-labelledby="section-mvp"
            className="mt-7 rounded-xl border border-[#6366F1]/35 bg-[#6366F1]/[0.07] p-5"
          >
            <h3
              id="section-mvp"
              className="flex items-center gap-2 text-sm font-semibold text-[#C7D2FE]"
            >
              <Lightbulb className="h-4 w-4 text-[#818CF8]" aria-hidden="true" />
              <span>Suggested MVP angle</span>
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[var(--ink)]">
              {problem.mvpIdea}
            </p>
          </section>
        </div>

        {/* Sticky action bar synced with card grid */}
        <div className="flex items-center justify-between gap-3 border-t border-[var(--border)] bg-[var(--surface)] px-6 py-4">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => onToggleUpvote(problem.id)}
              aria-pressed={isUpvoted}
              className={`inline-flex h-10 shrink-0 items-center gap-2 whitespace-nowrap rounded-lg border px-4 text-sm font-medium transition-colors ${
                isUpvoted
                  ? 'border-[#6366F1] bg-[#6366F1] text-[var(--ink)]'
                  : 'border-[var(--border)] bg-[var(--bg)] text-[var(--ink)] hover:border-[var(--border-strong)]'
              }`}
            >
              <ArrowUp className="h-4 w-4" aria-hidden="true" />
              <span className="tabular-nums">{displayUpvotes}</span>
              <span>{isUpvoted ? 'Upvoted' : 'Upvote'}</span>
            </button>

            <button
              type="button"
              onClick={() => onToggleSave(problem.id)}
              aria-pressed={isSaved}
              className={`inline-flex h-10 shrink-0 items-center gap-2 whitespace-nowrap rounded-lg border px-4 text-sm font-medium transition-colors ${
                isSaved
                  ? 'border-[#10B981]/60 bg-[#10B981]/15 text-[#6EE7B7]'
                  : 'border-[var(--border)] bg-[var(--bg)] text-[var(--ink)] hover:border-[var(--border-strong)]'
              }`}
            >
              <Bookmark
                className={`h-4 w-4 ${isSaved ? 'fill-[#10B981] text-[#10B981]' : ''}`}
                aria-hidden="true"
              />
              <span>{isSaved ? 'Saved' : 'Save Problem'}</span>
            </button>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="hidden h-10 shrink-0 items-center whitespace-nowrap rounded-lg px-3 text-sm text-[var(--muted)] transition-colors hover:text-[var(--ink)] sm:inline-flex"
          >
            Close
            <kbd className="ml-2 rounded border border-[var(--border)] bg-[var(--bg)] px-1.5 py-0.5 font-mono text-[10px]">
              Esc
            </kbd>
          </button>
        </div>
      </aside>
    </div>
  );
}
