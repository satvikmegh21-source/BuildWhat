import { ArrowUp, Bookmark, Clock } from 'lucide-react';
import { ProblemItem } from '../types/problem';
import { getMonetizationShortLabel } from '../utils/filters';

interface ProblemCardProps {
  problem: ProblemItem;
  isSaved: boolean;
  isUpvoted: boolean;
  onSelect: (problem: ProblemItem) => void;
  onToggleSave: (id: string) => void;
  onToggleUpvote: (id: string) => void;
}

function getSeverityBarColor(score: number): string {
  if (score >= 8) return 'bg-[#6366F1]';
  if (score >= 5) return 'bg-[#A1A1AA]';
  return 'bg-[#52525B]';
}

function getMonetizationTextClass(level: ProblemItem['monetization']): string {
  if (level === 'High (B2B/SaaS)') return 'text-[#6EE7B7] font-semibold';
  if (level === 'Medium (Micro-SaaS)') return 'text-[#D4D4D8] font-medium';
  return 'text-[#A1A1AA] font-medium';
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

  return (
    <article className="group relative flex h-full flex-col rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5 transition-[border-color,background-color] duration-200 hover:border-[#6366F1]/55 hover:bg-[#141418]">
      {/* Header metadata: quiet typographic separation instead of extra pill borders */}
      <div className="mb-3 flex items-center justify-between gap-3 text-xs">
        <span className="truncate font-medium text-[#D4D4D8]">
          {problem.niche}
        </span>
        <span className="shrink-0 font-medium text-[var(--muted)]">
          {problem.source}
        </span>
      </div>

      {/* Clickable heading stretching across the card body */}
      <h3 className="text-[15px] font-semibold leading-snug tracking-[-0.01em] text-[var(--ink)] transition-colors group-hover:text-white">
        <button
          type="button"
          onClick={() => onSelect(problem)}
          className="text-left focus-visible:rounded after:absolute after:inset-0 after:rounded-xl after:content-['']"
        >
          {problem.title}
        </button>
      </h3>

      {/* 2-line summary */}
      <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-[var(--muted)]">
        {problem.summary}
      </p>

      {/* Clean horizontal metrics row (no nested badge soup) */}
      <div className="mb-5 mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-[var(--border)]/60 pt-3.5 text-xs">
        <div
          className="inline-flex items-center gap-2"
          title={`Severity score ${problem.severity} out of 10`}
        >
          <span className="h-1.5 w-10 overflow-hidden rounded-full bg-[#27272A]" aria-hidden="true">
            <span
              className={`block h-full rounded-full ${getSeverityBarColor(problem.severity)}`}
              style={{ width: `${problem.severity * 10}%` }}
            />
          </span>
          <span className="tabular-nums font-semibold text-[var(--ink)]">
            {problem.severity}/10
          </span>
        </div>

        <span className="inline-flex items-center gap-1 font-medium text-[#D4D4D8]">
          <Clock className="h-3.5 w-3.5 text-[#71717A]" aria-hidden="true" />
          <span>{problem.difficulty}</span>
        </span>

        <span className={getMonetizationTextClass(problem.monetization)}>
          {getMonetizationShortLabel(problem.monetization)}
        </span>
      </div>

      {/* Action row pinned cleanly to the bottom */}
      <div className="relative z-10 mt-auto flex items-center justify-between gap-3 pt-1">
        <button
          type="button"
          onClick={() => onToggleUpvote(problem.id)}
          aria-pressed={isUpvoted}
          aria-label={`${isUpvoted ? 'Remove upvote from' : 'Upvote'} ${problem.title} (${displayUpvotes} upvotes)`}
          className={`inline-flex h-8 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border px-2.5 text-xs font-medium transition-colors ${
            isUpvoted
              ? 'border-[#6366F1] bg-[#6366F1]/15 text-[var(--ink)]'
              : 'border-[var(--border)] bg-[var(--bg)] text-[var(--muted)] hover:border-[var(--border-strong)] hover:text-[var(--ink)]'
          }`}
        >
          <ArrowUp
            className={`h-3.5 w-3.5 ${isUpvoted ? 'text-[#818CF8]' : ''}`}
            aria-hidden="true"
          />
          <span className="tabular-nums">{displayUpvotes}</span>
        </button>

        <button
          type="button"
          onClick={() => onToggleSave(problem.id)}
          aria-pressed={isSaved}
          aria-label={`${isSaved ? 'Remove bookmark for' : 'Save'} ${problem.title}`}
          className={`inline-flex h-8 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border px-2.5 text-xs font-medium transition-colors ${
            isSaved
              ? 'border-[#10B981]/50 bg-[#10B981]/10 text-[#6EE7B7]'
              : 'border-[var(--border)] bg-[var(--bg)] text-[var(--muted)] hover:border-[var(--border-strong)] hover:text-[var(--ink)]'
          }`}
        >
          <Bookmark
            className={`h-3.5 w-3.5 ${isSaved ? 'fill-[#10B981] text-[#10B981]' : ''}`}
            aria-hidden="true"
          />
          <span>{isSaved ? 'Saved' : 'Save'}</span>
        </button>
      </div>
    </article>
  );
}
