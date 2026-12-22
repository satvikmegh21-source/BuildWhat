import { ArrowUp, Bookmark, Clock, ExternalLink } from 'lucide-react';
import { sanitizeExternalUrl } from '../lib/validation';
import { ProblemItem } from '../types/problem';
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
  const safeSourceUrl = sanitizeExternalUrl(problem.sourceUrl);

  return (
    <article className="group relative flex h-full flex-col rounded-[20px] border border-black/12 bg-white p-5 shadow-soft transition-[border-color,transform] duration-200 hover:-translate-y-0.5 hover:border-black/45">
      {/* Header metadata: pastel Bauhaus swatch + niche + mono source */}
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
          {problem.source}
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
      <p className="mt-2 line-clamp-2 text-[13.5px] leading-relaxed text-black/62">
        {problem.summary}
      </p>

      {/* Clean horizontal hairline row (Loopsii checklist style) */}
      <div className="mb-4 mt-4 flex flex-wrap items-center gap-x-3.5 gap-y-2 border-y border-black/10 py-3 text-xs">
        <div
          className="inline-flex items-center gap-2"
          title={`Severity score ${problem.severity} out of 10`}
        >
          <span className="h-1.5 w-10 overflow-hidden rounded-full bg-black/10" aria-hidden="true">
            <span
              className="block h-full rounded-full bg-black"
              style={{ width: `${problem.severity * 10}%` }}
            />
          </span>
          <span className="tabular-nums font-mono font-semibold text-black">
            {problem.severity}/10
          </span>
        </div>

        <span className="inline-flex items-center gap-1 font-medium text-black/75">
          <Clock className="h-3.5 w-3.5 text-black/45" aria-hidden="true" />
          <span>{problem.difficulty}</span>
        </span>

        {isHighMon ? (
          <span className="rounded-full bg-[#c4f041] px-2 py-0.5 text-[11px] font-semibold text-black">
            {getMonetizationShortLabel(problem.monetization)}
          </span>
        ) : (
          <span className="text-[11px] font-medium text-black/70">
            {getMonetizationShortLabel(problem.monetization)}
          </span>
        )}
      </div>

      {/* Honest source line: clickable link when verified, explicit pending label otherwise */}
      <div className="relative z-10 mb-3 text-[11px] font-mono text-black/65">
        {safeSourceUrl ? (
          <a
            href={safeSourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 underline decoration-black/25 underline-offset-2 transition-colors hover:text-black hover:decoration-black"
          >
            <span>Source thread</span>
            <ExternalLink className="h-3 w-3" aria-hidden="true" />
          </a>
        ) : (
          <span>Source pending (illustrative entry)</span>
        )}
      </div>

      {/* Action row pinned cleanly to the bottom */}
      <div className="relative z-10 mt-auto flex items-center justify-between gap-2 pt-0.5">
        <button
          type="button"
          onClick={() => onToggleUpvote(problem.id)}
          aria-pressed={isUpvoted}
          aria-label={`${isUpvoted ? 'Remove upvote from' : 'Upvote'} ${problem.title} (${displayUpvotes} upvotes)`}
          className={`inline-flex h-10 sm:h-8 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border px-3.5 sm:px-3 text-xs font-medium transition-colors ${
            isUpvoted
              ? 'border-black bg-black text-white'
              : 'border-black/15 bg-white text-black hover:border-black'
          }`}
        >
          <ArrowUp
            className={`h-3.5 w-3.5 ${isUpvoted ? 'text-[#c4f041]' : 'text-black/70'}`}
            aria-hidden="true"
          />
          <span className="tabular-nums font-mono">{displayUpvotes}</span>
        </button>

        <button
          type="button"
          onClick={() => onToggleSave(problem.id)}
          aria-pressed={isSaved}
          aria-label={`${isSaved ? 'Remove bookmark for' : 'Save'} ${problem.title}`}
          className={`inline-flex h-10 sm:h-8 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border px-3.5 sm:px-3 text-xs font-medium transition-colors ${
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
