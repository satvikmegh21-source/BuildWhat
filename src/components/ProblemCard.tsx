import { ArrowUp, Bookmark, Clock, ExternalLink } from 'lucide-react';
import { ProblemItem } from '../types/problem';
import { formatSourceDate, resolveEvidence } from '../utils/evidence';
import { getMonetizationShortLabel } from '../utils/filters';
import { getNicheColor } from '../utils/nicheTheme';

interface ProblemCardProps {
  problem: ProblemItem;
  isSaved: boolean;
  isUpvoted: boolean;
  onSelect: (problem: ProblemItem) => void;
  onToggleSave: (id: string) => void;
  onToggleUpvote: (id: string) => void;
}

export function ProblemCard({
  problem,
  isSaved,
  isUpvoted,
  onSelect,
  onToggleSave,
  onToggleUpvote,
}: ProblemCardProps) {
  const displayUpvotes = problem.upvotes + (isUpvoted ? 1 : 0);
  const nicheColor = getNicheColor(problem.niche);
  const isHighMon = problem.monetization === 'High (B2B/SaaS)';
  const evidence = resolveEvidence(problem);

  return (
    <article className="group relative flex h-full flex-col rounded-[20px] border border-black/12 bg-white p-5 shadow-soft transition-[border-color,transform] duration-200 hover:-translate-y-0.5 hover:border-black/45">
      {/* Header metadata: pastel Bauhaus swatch + niche + honest source/date */}
      <div className="mb-3.5 flex items-center justify-between gap-3 text-xs">
        <span className="inline-flex min-w-0 items-center gap-2 font-medium text-black">
          <span
            aria-hidden="true"
            className="h-2.5 w-2.5 shrink-0 rounded-[3px] border border-black/25"
            style={{ backgroundColor: nicheColor }}
          />
          <span className="truncate">{problem.niche}</span>
        </span>
        <span className="shrink-0 font-mono text-[10.5px] uppercase tracking-[0.04em] text-black/65">
          {evidence.status === 'verified' && evidence.publishedAt
            ? `${evidence.platform} / ${formatSourceDate(evidence.publishedAt)}`
            : 'Source unverified'}
        </span>
      </div>

      {/* Clickable heading stretching over the card body */}
      <h3 className="text-[16px] font-semibold leading-snug tracking-[-0.02em] text-black">
        <button
          type="button"
          onClick={() => onSelect(problem)}
          className="text-left focus-visible:rounded after:absolute after:inset-0 after:rounded-[20px] after:content-['']"
        >
          {problem.title}
        </button>
      </h3>

      {/* 2-line summary */}
      <p className="mt-2 line-clamp-2 text-[13.5px] leading-relaxed text-black/65">
        {problem.summary}
      </p>

      {/* Clean horizontal hairline row clearly labeled as estimates / hypotheses */}
      <div className="mb-4 mt-4 flex flex-wrap items-center gap-x-3.5 gap-y-2 border-y border-black/10 py-3 text-xs">
        <div
          className="inline-flex items-center gap-2"
          title={`Estimated Severity: ${problem.severity}/10 (BuildWhat score)`}
        >
          <span className="h-1.5 w-10 overflow-hidden rounded-full bg-black/10" aria-hidden="true">
            <span
              className="block h-full rounded-full bg-black"
              style={{ width: `${problem.severity * 10}%` }}
            />
          </span>
          <span className="tabular-nums font-mono font-semibold text-black">
            Est. {problem.severity}/10
          </span>
        </div>

        <span className="inline-flex items-center gap-1 font-medium text-black/75">
          <Clock className="h-3.5 w-3.5 text-black/60" aria-hidden="true" />
          <span>{problem.difficulty}</span>
        </span>

        {isHighMon ? (
          <span
            title="Monetization hypothesis"
            className="rounded-full bg-[#c4f041] px-2 py-0.5 text-[11px] font-semibold text-black"
          >
            {getMonetizationShortLabel(problem.monetization)} · Hyp.
          </span>
        ) : (
          <span title="Monetization hypothesis" className="text-[11px] font-medium text-black/70">
            {getMonetizationShortLabel(problem.monetization)}
          </span>
        )}
      </div>

      {/* Honest source line: clickable link only when verified with valid URL */}
      <div className="relative z-10 mb-3 font-mono text-[11px] text-black/65">
        {evidence.status === 'verified' && evidence.url ? (
          <a
            href={evidence.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 underline decoration-black/25 underline-offset-2 transition-colors hover:text-black hover:decoration-black"
          >
            <span>View original source</span>
            <ExternalLink className="h-3 w-3" aria-hidden="true" />
          </a>
        ) : evidence.status === 'needs_verification' ? (
          <span>Source unverified · Date unverified</span>
        ) : (
          <span>Illustrative example · Source unverified</span>
        )}
      </div>

      {/* Action row pinned cleanly to the bottom (genuine local votes only) */}
      <div className="relative z-10 mt-auto flex items-center justify-between gap-2 pt-0.5">
        <button
          type="button"
          onClick={() => onToggleUpvote(problem.id)}
          aria-pressed={isUpvoted}
          aria-label={
            displayUpvotes === 0
              ? `Upvote ${problem.title} (no votes yet)`
              : `${isUpvoted ? 'Remove upvote from' : 'Upvote'} ${problem.title} (${displayUpvotes} ${displayUpvotes === 1 ? 'vote' : 'votes'})`
          }
          className={`inline-flex h-10 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border px-3.5 text-xs font-medium transition-colors sm:h-8 sm:px-3 ${
            isUpvoted
              ? 'border-black bg-black text-white'
              : 'border-black/15 bg-white text-black hover:border-black'
          }`}
        >
          <ArrowUp
            className={`h-3.5 w-3.5 ${isUpvoted ? 'text-[#c4f041]' : 'text-black/70'}`}
            aria-hidden="true"
          />
          <span className="tabular-nums font-mono">
            {displayUpvotes === 0 ? '0' : displayUpvotes}
          </span>
        </button>

        <button
          type="button"
          onClick={() => onToggleSave(problem.id)}
          aria-pressed={isSaved}
          aria-label={`${isSaved ? 'Remove bookmark for' : 'Save'} ${problem.title}`}
          className={`inline-flex h-10 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border px-3.5 text-xs font-medium transition-colors sm:h-8 sm:px-3 ${
            isSaved
              ? 'border-black bg-[#c4f041] text-black'
              : 'border-black/15 bg-white text-black hover:border-black'
          }`}
        >
          <Bookmark
            className={`h-3.5 w-3.5 ${isSaved ? 'fill-black text-black' : 'text-black/65'}`}
            aria-hidden="true"
          />
          <span>{isSaved ? 'Saved' : 'Save'}</span>
        </button>
      </div>
    </article>
  );
}
