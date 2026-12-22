import {
  Difficulty,
  FilterState,
  Monetization,
  ProblemItem,
  SeverityBucket,
  SortOption,
} from '../types/problem';

export function getSeverityBucket(score: number): SeverityBucket {
  if (score >= 8) return 'Critical (8–10)';
  if (score >= 5) return 'Moderate (5–7)';
  return 'Minor (1–4)';
}

export function getMonetizationRank(level: Monetization): number {
  switch (level) {
    case 'High (B2B/SaaS)':
      return 3;
    case 'Medium (Micro-SaaS)':
      return 2;
    case 'Low (Free/Ad-supported)':
      return 1;
  }
}

export function getDifficultyRank(level: Difficulty): number {
  switch (level) {
    case 'Weekend Project':
      return 1;
    case '1–2 Weeks':
      return 2;
    case '1+ Month':
      return 3;
  }
}

export function getMonetizationShortLabel(level: Monetization): string {
  switch (level) {
    case 'High (B2B/SaaS)':
      return 'High · B2B';
    case 'Medium (Micro-SaaS)':
      return 'Medium · Micro';
    case 'Low (Free/Ad-supported)':
      return 'Low · Free/Ad';
  }
}

export function matchesFilters(
  item: ProblemItem,
  filters: FilterState,
  savedIds: Set<string>,
  omit?: keyof Omit<FilterState, 'search' | 'savedOnly'>
): boolean {
  if (filters.savedOnly && !savedIds.has(item.id)) {
    return false;
  }

  const query = filters.search.trim().toLowerCase();
  if (query.length > 0) {
    const haystack = [
      item.title,
      item.summary,
      item.fullDescription,
      item.niche,
      item.source,
      item.evidenceQuote ?? '',
      item.evidenceSource ?? '',
      item.original_quote ?? '',
      item.source_title ?? '',
      item.targetAudience,
      item.mvpIdea,
    ]
      .join(' ')
      .toLowerCase();
    if (!haystack.includes(query)) {
      return false;
    }
  }

  if (omit !== 'niches' && filters.niches.length > 0) {
    if (!filters.niches.includes(item.niche)) return false;
  }

  if (omit !== 'sources' && filters.sources.length > 0) {
    if (!filters.sources.includes(item.source)) return false;
  }

  if (omit !== 'difficulties' && filters.difficulties.length > 0) {
    if (!filters.difficulties.includes(item.difficulty)) return false;
  }

  if (omit !== 'monetizations' && filters.monetizations.length > 0) {
    if (!filters.monetizations.includes(item.monetization)) return false;
  }

  if (omit !== 'severities' && filters.severities.length > 0) {
    const bucket = getSeverityBucket(item.severity);
    if (!filters.severities.includes(bucket)) return false;
  }

  return true;
}

export function filterAndSortProblems(
  problems: ProblemItem[],
  filters: FilterState,
  sortBy: SortOption,
  savedIds: Set<string>,
  upvotedIds: Set<string>
): ProblemItem[] {
  const filtered = problems.filter((item) => matchesFilters(item, filters, savedIds));

  return [...filtered].sort((a, b) => {
    const upvotesA = a.upvotes + (upvotedIds.has(a.id) ? 1 : 0);
    const upvotesB = b.upvotes + (upvotedIds.has(b.id) ? 1 : 0);

    switch (sortBy) {
      case 'most-severe':
        return b.severity - a.severity || upvotesB - upvotesA;
      case 'highest-monetization':
        return (
          getMonetizationRank(b.monetization) - getMonetizationRank(a.monetization) ||
          b.severity - a.severity
        );
      case 'easiest-to-build':
        return (
          getDifficultyRank(a.difficulty) - getDifficultyRank(b.difficulty) ||
          b.severity - a.severity
        );
      case 'most-upvoted':
        return upvotesB - upvotesA || b.severity - a.severity;
    }
  });
}

export function countActiveFilters(filters: FilterState): number {
  return (
    filters.niches.length +
    filters.sources.length +
    filters.difficulties.length +
    filters.monetizations.length +
    filters.severities.length +
    (filters.search.trim().length > 0 ? 1 : 0) +
    (filters.savedOnly ? 1 : 0)
  );
}

export function formatRelativeDate(isoDate: string): string {
  const date = new Date(isoDate);
  const now = new Date('2026-12-22T00:00:00Z');
  const diffDays = Math.max(0, Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24)));
  if (diffDays === 0) return 'Today';
  if (diffDays === 1) return '1d ago';
  if (diffDays < 30) return `${diffDays}d ago`;
  const months = Math.floor(diffDays / 30);
  return `${months}mo ago`;
}
