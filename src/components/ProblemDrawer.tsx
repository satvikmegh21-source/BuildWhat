import { useEffect, useRef } from 'react';
import {
  AlertCircle,
  ArrowUp,
  Bookmark,
  CheckCircle2,
  Clock,
  DollarSign,
  ExternalLink,
  Info,
  Lightbulb,
  Users,
  X,
} from 'lucide-react';
import { useFocusTrap } from '../hooks/useFocusTrap';
import { sanitizeExternalUrl } from '../lib/validation';
import { ProblemItem } from '../types/problem';
import { formatSourceDate, resolveEvidence } from '../utils/evidence';
import { getNicheColor } from '../utils/nicheTheme';

interface ProblemDrawerProps {
  problem: ProblemItem | null;
  isSaved: boolean;
  isUpvoted: boolean;
  onClose: () => void;
  onToggleSave: (id: string) => void;
  onToggleUpvote: (id: string) => void;
}

const EVIDENCE_TYPE_LABELS: Record<string, string> = {
  thread: 'Public thread',
  review: 'User review',
  comment: 'Public comment',
  issue: 'Issue report',
  survey: 'Survey response',
  illustrative_example: 'Illustrative example',
};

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
  const evidence = resolveEvidence(problem);
  const safeWtpCitationUrl = sanitizeExternalUrl(problem.wtp_citation_url);
  const isWtpResearchBacked = problem.wtp_basis === 'research_backed' && Boolean(safeWtpCitationUrl);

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

      {/* Drawer panel: preserves BuildWhat drafting sheet, pastel header, and lime accents */}
      <aside
        ref={drawerRef}
        className="animate-drawer-in relative z-10 flex h-full w-full max-w-2xl flex-col border-l border-black/15 bg-white shadow-drawer"
      >
        {/* Pastel top bar keyed to niche */}
        <div
          className="flex items-center justify-between gap-4 border-b border-black/15 px-5 py-4 sm:px-6"
          style={{ backgroundColor: nicheColor }}
        >
          <div className="flex min-w-0 flex-wrap items-center gap-2 text-xs">
            <span className="font-semibold text-black">{problem.niche}</span>
            <span className="text-black/45" aria-hidden="true">
              /
            </span>
            {evidence.status === 'verified' && evidence.publishedAt ? (
              <>
                <span className="font-mono text-[11px] uppercase tracking-[0.04em] text-black/80">
                  {evidence.platform}
                </span>
                <span className="text-black/45" aria-hidden="true">
                  /
                </span>
                <span className="font-mono text-[11px] text-black/75">
                  {formatSourceDate(evidence.publishedAt)}
                </span>
              </>
            ) : (
              <span className="font-mono text-[11px] text-black/75">
                Source unverified · Date unverified
              </span>
            )}
          </div>

          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label="Close problem details"
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-black/25 bg-white text-black transition-colors hover:bg-black hover:text-white"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Scrollable body */}
        <div className="custom-scrollbar min-h-0 flex-1 overflow-y-auto px-5 py-6 sm:px-6 sm:py-7">
          {/* Header summary */}
          <div>
            <div className="flex flex-wrap items-center gap-2">
              {evidence.status === 'verified' && (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-black bg-[#c4f041] px-2.5 py-0.5 font-mono text-[10.5px] font-semibold uppercase tracking-[0.04em] text-black">
                  <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                  <span>Verified source</span>
                </span>
              )}
              {evidence.status === 'needs_verification' && (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-black/30 bg-[#f3bd77] px-2.5 py-0.5 font-mono text-[10.5px] font-semibold uppercase tracking-[0.04em] text-black">
                  <AlertCircle className="h-3 w-3" aria-hidden="true" />
                  <span>Needs verification</span>
                </span>
              )}
              {evidence.status === 'illustrative' && (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-black/20 bg-[#f0f0f0] px-2.5 py-0.5 font-mono text-[10.5px] font-semibold uppercase tracking-[0.04em] text-black/80">
                  <Info className="h-3 w-3" aria-hidden="true" />
                  <span>Illustrative example</span>
                </span>
              )}
              <span className="font-mono text-[10.5px] uppercase tracking-[0.04em] text-black/65">
                {EVIDENCE_TYPE_LABELS[evidence.type] ?? 'Problem brief'}
              </span>
            </div>

            <h2
              id="drawer-problem-title"
              className="mt-3 text-2xl font-semibold leading-tight tracking-[-0.03em] text-black sm:text-[28px]"
            >
              {problem.title}
            </h2>
            <p className="mt-3 text-[15px] leading-relaxed text-black/70">
              {problem.summary}
            </p>
          </div>

          {/* 1. EVIDENCE & ORIGINAL SOURCE (STRICTLY SEPARATED FROM ANALYSIS) */}
          <section
            aria-labelledby="section-evidence"
            className="mt-6 border-t border-black/12 pt-6"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 id="section-evidence" className="text-sm font-semibold text-black">
                Source &amp; evidence
              </h3>
              <span className="font-mono text-[10.5px] uppercase tracking-[0.05em] text-black/60">
                Facts &amp; attribution
              </span>
            </div>

            {evidence.status === 'verified' && evidence.url && evidence.publishedAt && (
              <div className="graph-paper mt-3 rounded-[16px] border border-black/20 bg-[#f8f8f8] p-4 sm:p-5">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[11px] text-black/75">
                  <span className="font-semibold text-black">{evidence.platform}</span>
                  <span aria-hidden="true" className="text-black/35">·</span>
                  <span>Published {formatSourceDate(evidence.publishedAt)}</span>
                  {evidence.verifiedAt && (
                    <>
                      <span aria-hidden="true" className="text-black/35">·</span>
                      <span>Verified {formatSourceDate(evidence.verifiedAt)}</span>
                    </>
                  )}
                </div>

                {evidence.title && (
                  <p className="mt-2 text-xs font-medium text-black/80">{evidence.title}</p>
                )}

                {evidence.originalQuote && (
                  <blockquote className="mt-3 pl-3">
                    <p className="text-[14.5px] italic leading-relaxed text-black">
                      “{evidence.originalQuote}”
                    </p>
                    {evidence.author && (
                      <footer className="mt-1.5 font-mono text-[11px] text-black/65">
                        — {evidence.author}
                      </footer>
                    )}
                  </blockquote>
                )}

                <div className="mt-4">
                  <a
                    href={evidence.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-9 items-center gap-1.5 whitespace-nowrap rounded-full bg-black px-4 text-xs font-medium text-white transition-colors hover:bg-black/85"
                  >
                    <span>View Original Source</span>
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                </div>
              </div>
            )}

            {evidence.status === 'needs_verification' && (
              <div className="mt-3 rounded-[16px] border border-black/20 bg-[#f3bd77]/20 p-4 sm:p-5">
                <p className="text-xs font-semibold text-black">
                  Source listed, not yet independently verified
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-black/75">
                  This entry includes partial source information from{' '}
                  <strong>{evidence.platform}</strong>, but BuildWhat has not yet independently
                  verified the original post, publication date, or quote. Do not treat it as
                  confirmed evidence.
                </p>

                <dl className="mt-3 space-y-1 font-mono text-[11px] text-black/75">
                  <div>
                    <dt className="inline font-semibold text-black">Platform: </dt>
                    <dd className="inline">{evidence.platform}</dd>
                  </div>
                  {evidence.title && (
                    <div>
                      <dt className="inline font-semibold text-black">Reference: </dt>
                      <dd className="inline">{evidence.title}</dd>
                    </div>
                  )}
                  {evidence.publishedAt && (
                    <div>
                      <dt className="inline font-semibold text-black">Reported date: </dt>
                      <dd className="inline">{formatSourceDate(evidence.publishedAt)}</dd>
                    </div>
                  )}
                </dl>

                {evidence.url && (
                  <div className="mt-4">
                    <a
                      href={evidence.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex h-9 items-center gap-1.5 whitespace-nowrap rounded-full border border-black/25 bg-white px-4 text-xs font-medium text-black transition-colors hover:border-black"
                    >
                      <span>Check Unverified Link</span>
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  </div>
                )}
              </div>
            )}

            {evidence.status === 'illustrative' && (
              <div className="mt-3 rounded-[16px] border border-dashed border-black/25 bg-[#f7f7f7] p-4 sm:p-5">
                <div className="flex items-start gap-2.5">
                  <Info className="mt-0.5 h-4 w-4 shrink-0 text-black/70" aria-hidden="true" />
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-black">
                      Illustrative Example — no verified original source linked
                    </p>
                    <p className="mt-1.5 text-xs leading-relaxed text-black/75">
                      No verified primary quote attached. This brief is an illustrative problem
                      scenario without a verified public post, review, or publication date.
                    </p>
                    <p className="mt-2 font-mono text-[11px] text-black/65">
                      Source unverified · Date unverified · Category: {evidence.platform}
                    </p>
                  </div>
                </div>
              </div>
            )}
          </section>

          {/* 2. BUILDWHAT ANALYSIS & ESTIMATES (CLEARLY SEPARATED FROM FACTS) */}
          <section
            aria-labelledby="section-analysis-heading"
            className="mt-7 border-t border-black/15 pt-6"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 id="section-analysis-heading" className="text-sm font-semibold text-black">
                BuildWhat analysis &amp; estimates
              </h3>
              <span className="font-mono text-[10.5px] uppercase tracking-[0.05em] text-black/60">
                Editorial estimates, not market research
              </span>
            </div>

            {/* Open hairline estimates strip */}
            <dl className="mt-4 grid grid-cols-1 gap-4 border-y border-black/12 py-4 sm:grid-cols-3">
              <div>
                <dt className="font-mono text-[10.5px] font-medium uppercase tracking-[0.05em] text-black/65">
                  Estimated severity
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
                <dd className="mt-0.5 text-[11px] text-black/65">
                  Estimated Severity: {problem.severity}/10 (BuildWhat score) —{' '}
                  <a
                    href="/policy-methodology#scoring"
                    className="underline decoration-black/30 underline-offset-2 hover:text-black"
                  >
                    Methodology
                  </a>
                </dd>
              </div>

              <div>
                <dt className="flex items-center gap-1 font-mono text-[10.5px] font-medium uppercase tracking-[0.05em] text-black/65">
                  <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Estimated build scope</span>
                </dt>
                <dd className="mt-1 text-sm font-semibold text-black">
                  {problem.difficulty}
                </dd>
                <dd className="mt-0.5 text-[11px] text-black/65">Rough MVP effort</dd>
              </div>

              <div>
                <dt className="flex items-center gap-1 font-mono text-[10.5px] font-medium uppercase tracking-[0.05em] text-black/65">
                  <DollarSign className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Monetization hypothesis</span>
                </dt>
                <dd className="mt-1 text-sm font-semibold text-black">
                  {problem.monetization}
                </dd>
                <dd className="mt-0.5 text-[11px] text-black/65">Unverified estimate</dd>
              </div>
            </dl>

            {/* BuildWhat's interpretation */}
            <div className="mt-6 space-y-5">
              <div>
                <h4 className="text-sm font-semibold text-black">
                  BuildWhat’s interpretation
                </h4>
                <p className="mt-2 text-sm leading-relaxed text-black/75">
                  {problem.fullDescription}
                </p>
              </div>

              <div>
                <h4 className="text-sm font-semibold text-black">Why it could matter</h4>
                <p className="mt-1.5 text-sm leading-relaxed text-black/75">
                  {problem.whyItMatters}
                </p>
              </div>
            </div>

            {/* Target audience & Monetization hypothesis */}
            <div className="mt-6 grid grid-cols-1 gap-5 border-t border-black/12 pt-5 sm:grid-cols-2">
              <div>
                <h4 className="flex items-center gap-1.5 text-sm font-semibold text-black">
                  <Users className="h-4 w-4 text-black/65" aria-hidden="true" />
                  <span>Target audience (hypothesis)</span>
                </h4>
                <p className="mt-2 text-sm leading-relaxed text-black/75">
                  {problem.targetAudience}
                </p>
              </div>

              <div>
                <h4 className="flex flex-wrap items-center gap-1.5 text-sm font-semibold text-black">
                  <DollarSign className="h-4 w-4 text-black/65" aria-hidden="true" />
                  <span>Est. WTP</span>
                  <span
                    className={`rounded-full px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-[0.04em] ${
                      isWtpResearchBacked
                        ? 'border border-black bg-[#c4f041] text-black'
                        : 'border border-black/20 bg-[#f0f0f0] text-black/80'
                    }`}
                  >
                    {isWtpResearchBacked ? 'Research-backed' : 'Hypothesis'}
                  </span>
                </h4>
                <p className="mt-2 text-sm leading-relaxed text-black/75">
                  {problem.willingnessToPay}
                </p>
                {isWtpResearchBacked && safeWtpCitationUrl ? (
                  <a
                    href={safeWtpCitationUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-1 inline-flex items-center gap-1 font-mono text-[10.5px] text-black underline decoration-black/30 underline-offset-2 hover:decoration-black"
                  >
                    <span>View pricing citation</span>
                    <ExternalLink className="h-3 w-3" aria-hidden="true" />
                  </a>
                ) : (
                  <p className="mt-1 font-mono text-[10.5px] text-black/65">
                    Hypothesis only — not verified market research.
                  </p>
                )}
              </div>
            </div>

            {/* Suggested MVP direction — preserves signature BuildWhat lime-green accent */}
            <div
              aria-labelledby="section-mvp"
              className="mt-6 rounded-[20px] border border-black/15 bg-[#c4f041] p-5"
            >
              <h4
                id="section-mvp"
                className="flex items-center gap-2 text-sm font-semibold text-black"
              >
                <Lightbulb className="h-4 w-4 text-black" aria-hidden="true" />
                <span>Suggested MVP direction (hypothesis)</span>
              </h4>
              <p className="mt-2 text-sm leading-relaxed text-black/85">
                {problem.mvpIdea}
              </p>
            </div>
          </section>
        </div>

        {/* Sticky action bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-black/12 bg-[#f0f0f0] px-5 py-4 sm:px-6">
          <div className="flex flex-wrap items-center gap-2.5">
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
              <ArrowUp
                className={`h-4 w-4 ${isUpvoted ? 'text-[#c4f041]' : ''}`}
                aria-hidden="true"
              />
              <span className="tabular-nums font-mono">
                {displayUpvotes === 0 ? '—' : displayUpvotes}
              </span>
              <span>
                {isUpvoted ? 'Upvoted' : displayUpvotes === 0 ? 'No votes yet' : 'Upvote'}
              </span>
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
            className="hidden h-10 shrink-0 items-center whitespace-nowrap rounded-full px-3 text-sm text-black/70 transition-colors hover:text-black sm:inline-flex"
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
