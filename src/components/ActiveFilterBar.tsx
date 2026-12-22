import { X } from 'lucide-react';
import {
  Difficulty,
  FilterState,
  Monetization,
  Niche,
  SeverityBucket,
  SourcePlatform,
} from '../types/problem';

interface ActiveFilterBarProps {
  filters: FilterState;
  onRemoveSearch: () => void;
  onRemoveSavedOnly: () => void;
  onRemoveNiche: (value: Niche) => void;
  onRemoveSource: (value: SourcePlatform) => void;
  onRemoveDifficulty: (value: Difficulty) => void;
  onRemoveMonetization: (value: Monetization) => void;
  onRemoveSeverity: (value: SeverityBucket) => void;
  onResetAll: () => void;
}

interface Pill {
  key: string;
  label: string;
  onRemove: () => void;
}

export function ActiveFilterBar({
  filters,
  onRemoveSearch,
  onRemoveSavedOnly,
  onRemoveNiche,
  onRemoveSource,
  onRemoveDifficulty,
  onRemoveMonetization,
  onRemoveSeverity,
  onResetAll,
}: ActiveFilterBarProps) {
  const pills: Pill[] = [];

  if (filters.savedOnly) {
    pills.push({
      key: 'saved-only',
      label: 'Saved Only',
      onRemove: onRemoveSavedOnly,
    });
  }

  if (filters.search.trim().length > 0) {
    pills.push({
      key: 'search',
      label: `Search: "${filters.search.trim()}"`,
      onRemove: onRemoveSearch,
    });
  }

  for (const niche of filters.niches) {
    pills.push({
      key: `niche-${niche}`,
      label: niche,
      onRemove: () => onRemoveNiche(niche),
    });
  }

  for (const source of filters.sources) {
    pills.push({
      key: `source-${source}`,
      label: source,
      onRemove: () => onRemoveSource(source),
    });
  }

  for (const difficulty of filters.difficulties) {
    pills.push({
      key: `diff-${difficulty}`,
      label: difficulty,
      onRemove: () => onRemoveDifficulty(difficulty),
    });
  }

  for (const monetization of filters.monetizations) {
    pills.push({
      key: `mon-${monetization}`,
      label: monetization,
      onRemove: () => onRemoveMonetization(monetization),
    });
  }

  for (const severity of filters.severities) {
    pills.push({
      key: `sev-${severity}`,
      label: severity,
      onRemove: () => onRemoveSeverity(severity),
    });
  }

  if (pills.length === 0) return null;

  return (
    <div
      aria-label="Active filters"
      className="mb-5 flex flex-wrap items-center gap-2"
    >
      {pills.map((pill) => (
        <span
          key={pill.key}
          className="inline-flex max-w-full items-center gap-1.5 rounded-full border border-[#3F3F46] bg-[#16161A] px-2.5 py-1 text-xs font-medium text-[#FAFAFA]"
        >
          <span className="truncate">{pill.label}</span>
          <button
            type="button"
            onClick={pill.onRemove}
            aria-label={`Remove filter ${pill.label}`}
            className="rounded-full p-0.5 text-[#A1A1AA] transition-colors hover:bg-[#27272A] hover:text-[#FAFAFA]"
          >
            <X className="h-3 w-3" aria-hidden="true" />
          </button>
        </span>
      ))}

      <button
        type="button"
        onClick={onResetAll}
        className="ml-1 whitespace-nowrap rounded-md px-2 py-1 text-xs font-medium text-[#A1A1AA] transition-colors hover:bg-[#16161A] hover:text-[#FAFAFA]"
      >
        Reset All
      </button>
    </div>
  );
}
