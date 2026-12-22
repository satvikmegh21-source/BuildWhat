import { useEffect, useRef } from 'react';
import {
  ArrowUp,
  Bookmark,
  Clock,
  DollarSign,
  ExternalLink,
  Lightbulb,
  Users,
  X,
} from 'lucide-react';
import { useFocusTrap } from '../hooks/useFocusTrap';
import { sanitizeExternalUrl } from '../lib/validation';
import { ProblemItem } from '../types/problem';
import { formatRelativeDate } from '../utils/filters';
import { getNicheColor } from '../utils/nicheTheme';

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
  const drawerRef = useRef<HTMLElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useFocusTrap(drawerRef, Boolean(problem), onClose);

  useEffect(() => {
    if (!problem) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [problem]);

  if (!problem) return null;

  const displayUpvotes = problem.upvotes + (isUpvoted ? 1 : 0);
  const nicheColor = getNicheColor(problem.niche);
  const safeSourceUrl = sanitizeExternalUrl(problem.sourceUrl);

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-labelledby="drawer-problem-title"
    >
      {/* Backdrop */}
      <div
        className="animate-fade-in fixed inset-0 bg-black/35 backdrop-blur-[2px]"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Drawer panel: Loopsii white drafting sheet with pastel header bar */}
      <aside
        ref={drawerRef}
        className="animate-drawer-in relative z-10 flex h-full w-full max-w-2xl flex-col border-l border-black/15 bg-white shadow-drawer"
      >
        {/* Pastel top bar keyed to niche */}
        <div
          className="flex items-center justify-between gap-4 border-b border-black/15 px-6 py-4"
          style={{ backgroundColor: nicheColor }}
        >
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="font-semibold text-black">{problem.niche}</span>
            <span className="text-black/40" aria-hidden="true">
              /
            </span>
            <span className="font-mono text-[11px] uppercase tracking-[0.04em] text-black/75">
              {problem.source}
            </span>
            <span className="text-black/40" aria-hidden="true">
              /
            </span>
            <span className="text-black/70">{formatRelativeDate(problem.createdAt)}</span>
          </div>

          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label="Close problem details"
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-black/25 bg-white text-black transition-colors hover:bg-black hover:text-white"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Scrollable body */}
        <div className="custom-scrollbar flex-1 overflow-y-auto px-6 py-7">
          <div>
            <p className="font-hand text-2xl font-medium text-[#547354]">
              Severity {problem.severity}/10 — {problem.severity >= 8 ? 'Critical pain point' : problem.severity >= 5 ? 'Moderate pain point' : 'Minor friction'}
            </p>
            <h2
              id="drawer-problem-title"
              className="mt-1 text-2xl font-semibold leading-tight tracking-[-0.03em] text-black sm:text-[28px]"
            >
              {problem.title}
            </h2>
            <p className="mt-3 text-[15px] leading-relaxed text-black/65">
              {problem.summary}
            </p>
          </div>

          {/* Open hairline metrics strip */}
          <dl className="mt-6 grid grid-cols-1 gap-4 border-y border-black/12 py-4 sm:grid-cols-3">
            <div>
              <dt className="font-mono text-[10.5px] font-medium uppercase tracking-[0.05em] text-black/50">
                Severity score
              </dt>
              <dd className="mt-1 flex items-center gap-2">
                <span className="h-2 w-12 overflow-hidden rounded-full bg-black/10" aria-hidden="true">
                  <span
                    className="block h-full rounded-full bg-black"
                    style={{ width: `${problem.severity * 10}%` }}
                  />
                </span>
                <span className="tabular-nums font-mono text-base font-semibold text-black">
                  {problem.severity}/10
                </span>
              </dd>
            </div>

            <div>
              <dt className="flex items-center gap-1 font-mono text-[10.5px] font-medium uppercase tracking-[0.05em] text-black/50">
                <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Build scope</span>
              </dt>
              <dd className="mt-1 text-sm font-semibold text-black">
                {problem.difficulty}
              </dd>
            </div>

            <div>
              <dt className="flex items-center gap-1 font-mono text-[10.5px] font-medium uppercase tracking-[0.05em] text-black/50">
                <DollarSign className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Monetization</span>
              </dt>
              <dd className="mt-1 text-sm font-semibold text-black">
                {problem.monetization}
              </dd>
            </div>
          </dl>

          {/* Breakdown */}
          <section aria-labelledby="section-breakdown" className="mt-7 space-y-5">
            <div>
              <h3 id="section-breakdown" className="text-sm font-semibold text-black">
                Problem breakdown
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-black/75">
                {problem.fullDescription}
              </p>
            </div>

            <div>
              <h4 className="text-sm font-semibold text-black">Why it matters</h4>
              <p className="mt-1.5 text-sm leading-relaxed text-black/75">
                {problem.whyItMatters}
              </p>
            </div>
          </section>

          {/* Evidence quote on subtle blush graph-paper inset */}
          <section
            aria-labelledby="section-evidence"
            className="mt-7 border-t border-black/12 pt-6"
          >
            <h3 id="section-evidence" className="text-sm font-semibold text-black">
              Evidence quote
            </h3>
            <blockquote className="graph-paper mt-3 rounded-[16px] border border-black/12 bg-[#f8f8f8] p-5 pl-7">
              <p className="text-[15px] italic leading-relaxed text-black">
                “{problem.evidenceQuote}”
              </p>
              <footer className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[11px] text-black/65">
                {safeSourceUrl ? (
                  <>
                    <span>{problem.evidenceSource}</span>
                    <a
                      href={safeSourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-medium text-black underline decoration-black/30 underline-offset-2 hover:decoration-black"
                    >
                      <span>Open source</span>
                      <ExternalLink className="h-3 w-3" aria-hidden="true" />
                    </a>
                  </>
                ) : (
                  <span>Illustrative sample — no live source URL linked yet ({problem.evidenceSource})</span>
                )}
              </footer>
            </blockquote>
          </section>

          {/* Target audience & Willingness to pay */}
          <section className="mt-7 grid grid-cols-1 gap-6 border-t border-black/12 pt-6 sm:grid-cols-2">
            <div>
              <h3 className="flex items-center gap-1.5 text-sm font-semibold text-black">
                <Users className="h-4 w-4 text-black/60" aria-hidden="true" />
                <span>Target audience</span>
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-black/75">
                {problem.targetAudience}
              </p>
            </div>

            <div>
              <h3 className="flex items-center gap-1.5 text-sm font-semibold text-black">
                <DollarSign className="h-4 w-4 text-black/60" aria-hidden="true" />
                <span>Willingness to pay</span>
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-black/75">
                {problem.willingnessToPay}
              </p>
            </div>
          </section>

          {/* Suggested MVP angle — Loopsii acid-lime highlight block */}
          <section
            aria-labelledby="section-mvp"
            className="mt-7 rounded-[20px] border border-black/15 bg-[#c4f041] p-5"
          >
            <h3
              id="section-mvp"
              className="flex items-center gap-2 text-sm font-semibold text-black"
            >
              <Lightbulb className="h-4 w-4 text-black" aria-hidden="true" />
              <span>Suggested MVP angle</span>
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-black/85">
              {problem.mvpIdea}
            </p>
          </section>
        </div>

        {/* Sticky action bar */}
        <div className="flex items-center justify-between gap-3 border-t border-black/12 bg-[#f0f0f0] px-6 py-4">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => onToggleUpvote(problem.id)}
              aria-pressed={isUpvoted}
              className={`inline-flex h-10 shrink-0 items-center gap-2 whitespace-nowrap rounded-full border px-4 text-sm font-medium transition-colors ${
                isUpvoted
                  ? 'border-black bg-black text-white'
                  : 'border-black/20 bg-white text-black hover:border-black'
              }`}
            >
              <ArrowUp className={`h-4 w-4 ${isUpvoted ? 'text-[#c4f041]' : ''}`} aria-hidden="true" />
              <span className="tabular-nums font-mono">{displayUpvotes}</span>
              <span>{isUpvoted ? 'Upvoted' : 'Upvote'}</span>
            </button>

            <button
              type="button"
              onClick={() => onToggleSave(problem.id)}
              aria-pressed={isSaved}
              className={`inline-flex h-10 shrink-0 items-center gap-2 whitespace-nowrap rounded-full border px-4 text-sm font-medium transition-colors ${
                isSaved
                  ? 'border-black bg-[#c4f041] text-black'
                  : 'border-black/20 bg-white text-black hover:border-black'
              }`}
            >
              <Bookmark
                className={`h-4 w-4 ${isSaved ? 'fill-black text-black' : ''}`}
                aria-hidden="true"
              />
              <span>{isSaved ? 'Saved' : 'Save Problem'}</span>
            </button>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="hidden h-10 shrink-0 items-center whitespace-nowrap rounded-full px-3 text-sm text-black/60 transition-colors hover:text-black sm:inline-flex"
          >
            Close
            <kbd className="ml-2 rounded border border-black/20 bg-white px-1.5 py-0.5 font-mono text-[10px] text-black">
              Esc
            </kbd>
          </button>
        </div>
      </aside>
    </div>
  );
}
