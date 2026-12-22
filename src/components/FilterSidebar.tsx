import { RefObject } from 'react';
import { Check, RotateCcw, Search, X } from 'lucide-react';
import {
  DIFFICULTIES,
  Difficulty,
  FilterState,
  MONETIZATIONS,
  Monetization,
  NICHES,
  Niche,
  ProblemItem,
  SEVERITY_BUCKETS,
  SOURCES,
  SeverityBucket,
  SourcePlatform,
} from '../types/problem';
import { getSeverityBucket, matchesFilters } from '../utils/filters';

interface FilterSidebarProps {
  problems: ProblemItem[];
  filters: FilterState;
  savedIds: Set<string>;
  searchInputRef: RefObject<HTMLInputElement>;
  onSearchChange: (value: string) => void;
  onToggleNiche: (value: Niche) => void;
  onToggleSource: (value: SourcePlatform) => void;
  onToggleDifficulty: (value: Difficulty) => void;
  onToggleMonetization: (value: Monetization) => void;
  onToggleSeverity: (value: SeverityBucket) => void;
  onResetAll: () => void;
  activeFilterCount: number;
  isMobileOpen: boolean;
  onCloseMobile: () => void;
}

interface CheckboxGroupProps<T extends string> {
  title: string;
  idPrefix: string;
  options: readonly T[];
  selected: readonly T[];
  getCount: (option: T) => number;
  onToggle: (option: T) => void;
}

function CheckboxGroup<T extends string>({
  title,
  idPrefix,
  options,
  selected,
  getCount,
  onToggle,
}: CheckboxGroupProps<T>) {
  return (
    <fieldset className="border-t border-[#27272A] pt-5 first:border-t-0 first:pt-0">
      <legend className="mb-3 text-xs font-medium uppercase tracking-wider text-[#A1A1AA]">
        {title}
      </legend>
      <div className="space-y-1">
        {options.map((option) => {
          const isChecked = selected.includes(option);
          const count = getCount(option);
          const inputId = `${idPrefix}-${option.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
          const isEmpty = count === 0 && !isChecked;

          return (
            <label
              key={option}
              htmlFor={inputId}
              className={`group flex cursor-pointer select-none items-center justify-between gap-2 rounded-md px-2 py-1.5 text-sm transition-colors ${
                isChecked
                  ? 'bg-[#6366F1]/10 text-[#FAFAFA]'
                  : isEmpty
                    ? 'text-[#71717A] hover:bg-[#16161A] hover:text-[#A1A1AA]'
                    : 'text-[#D4D4D8] hover:bg-[#16161A] hover:text-[#FAFAFA]'
              }`}
            >
              <span className="flex min-w-0 items-center gap-2.5">
                <input
                  id={inputId}
                  type="checkbox"
                  checked={isChecked}
                  onChange={() => onToggle(option)}
                  className="sr-only-checkbox peer"
                />
                <span
                  aria-hidden="true"
                  className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border transition-colors peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[#6366F1] ${
                    isChecked
                      ? 'border-[#6366F1] bg-[#6366F1] text-[#FAFAFA]'
                      : 'border-[#3F3F46] bg-[#09090B] group-hover:border-[#71717A]'
                  }`}
                >
                  {isChecked && <Check className="h-3 w-3 stroke-[3]" />}
                </span>
                <span className="truncate">{option}</span>
              </span>
              <span
                className={`tabular-nums text-xs ${
                  isChecked ? 'text-[#C7D2FE]' : 'text-[#71717A] group-hover:text-[#A1A1AA]'
                }`}
              >
                {count}
              </span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}

export function FilterSidebar({
  problems,
  filters,
  savedIds,
  searchInputRef,
  onSearchChange,
  onToggleNiche,
  onToggleSource,
  onToggleDifficulty,
  onToggleMonetization,
  onToggleSeverity,
  onResetAll,
  activeFilterCount,
  isMobileOpen,
  onCloseMobile,
}: FilterSidebarProps) {
  const countNiche = (value: Niche) =>
    problems.filter((p) => p.niche === value && matchesFilters(p, filters, savedIds, 'niches'))
      .length;

  const countSource = (value: SourcePlatform) =>
    problems.filter((p) => p.source === value && matchesFilters(p, filters, savedIds, 'sources'))
      .length;

  const countDifficulty = (value: Difficulty) =>
    problems.filter(
      (p) => p.difficulty === value && matchesFilters(p, filters, savedIds, 'difficulties')
    ).length;

  const countMonetization = (value: Monetization) =>
    problems.filter(
      (p) => p.monetization === value && matchesFilters(p, filters, savedIds, 'monetizations')
    ).length;

  const countSeverity = (value: SeverityBucket) =>
    problems.filter(
      (p) =>
        getSeverityBucket(p.severity) === value &&
        matchesFilters(p, filters, savedIds, 'severities')
    ).length;

  const renderFilterContent = (isMobile: boolean) => (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between gap-2 pb-4">
        <div className="flex items-center gap-2">
          <h2 className="text-sm font-semibold text-[#FAFAFA]">Filters</h2>
          {activeFilterCount > 0 && (
            <span className="tabular-nums rounded-full bg-[#6366F1]/20 px-2 py-0.5 text-[11px] font-medium text-[#C7D2FE]">
              {activeFilterCount}
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          {activeFilterCount > 0 && (
            <button
              type="button"
              onClick={onResetAll}
              className="inline-flex items-center gap-1 whitespace-nowrap rounded px-2 py-1 text-xs text-[#A1A1AA] transition-colors hover:bg-[#16161A] hover:text-[#FAFAFA]"
            >
              <RotateCcw className="h-3 w-3" aria-hidden="true" />
              <span>Reset</span>
            </button>
          )}
          {isMobile && (
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label="Close filters drawer"
              className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-[#27272A] bg-[#09090B] text-[#A1A1AA] hover:text-[#FAFAFA]"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      {/* Real-time keyword search */}
      <div className="relative mb-5">
        <label htmlFor={isMobile ? 'mobile-search' : 'desktop-search'} className="sr-only">
          Search problems by keyword, niche, or quote
        </label>
        <Search
          className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#71717A]"
          aria-hidden="true"
        />
        <input
          id={isMobile ? 'mobile-search' : 'desktop-search'}
          ref={isMobile ? undefined : searchInputRef}
          type="search"
          value={filters.search}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search keywords, quotes..."
          className="h-10 w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] pl-9 pr-8 text-sm text-[var(--ink)] placeholder:text-[#71717A] transition-colors focus:border-[var(--accent)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
        />
        {filters.search.length > 0 && (
          <button
            type="button"
            onClick={() => onSearchChange('')}
            aria-label="Clear search query"
            className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-0.5 text-[#71717A] hover:text-[#FAFAFA]"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        )}
      </div>

      <div className="custom-scrollbar flex-1 space-y-5 overflow-y-auto pr-1">
        <CheckboxGroup
          title="Niche / Passion"
          idPrefix={isMobile ? 'm-niche' : 'niche'}
          options={NICHES}
          selected={filters.niches}
          getCount={countNiche}
          onToggle={onToggleNiche}
        />

        <CheckboxGroup
          title="Source Platform"
          idPrefix={isMobile ? 'm-source' : 'source'}
          options={SOURCES}
          selected={filters.sources}
          getCount={countSource}
          onToggle={onToggleSource}
        />

        <CheckboxGroup
          title="Difficulty to Build"
          idPrefix={isMobile ? 'm-diff' : 'diff'}
          options={DIFFICULTIES}
          selected={filters.difficulties}
          getCount={countDifficulty}
          onToggle={onToggleDifficulty}
        />

        <CheckboxGroup
          title="Monetization Potential"
          idPrefix={isMobile ? 'm-mon' : 'mon'}
          options={MONETIZATIONS}
          selected={filters.monetizations}
          getCount={countMonetization}
          onToggle={onToggleMonetization}
        />

        <CheckboxGroup
          title="Severity Score"
          idPrefix={isMobile ? 'm-sev' : 'sev'}
          options={SEVERITY_BUCKETS}
          selected={filters.severities}
          getCount={countSeverity}
          onToggle={onToggleSeverity}
        />
      </div>

      {isMobile && (
        <div className="mt-4 border-t border-[#27272A] pt-4">
          <button
            type="button"
            onClick={onCloseMobile}
            className="h-10 w-full rounded-lg bg-[#6366F1] text-sm font-medium text-[#FAFAFA] transition-colors hover:bg-[#5254E8]"
          >
            Apply Filters
          </button>
        </div>
      )}
    </div>
  );

  return (
    <>
      {/* Desktop sticky sidebar */}
      <aside
        aria-label="Filter problems"
        className="hidden w-[272px] shrink-0 lg:block"
      >
        <div className="sticky top-20 flex max-h-[calc(100vh-6rem)] flex-col rounded-xl border border-[#27272A] bg-[#111114] p-4">
          {renderFilterContent(false)}
        </div>
      </aside>

      {/* Mobile slide-over drawer */}
      {isMobileOpen && (
        <div
          className="fixed inset-0 z-50 flex lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Filter problems"
        >
          <div
            className="animate-fade-in fixed inset-0 bg-black/75 backdrop-blur-[2px]"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="animate-drawer-in-left relative z-10 flex h-full w-full max-w-[320px] flex-col border-r border-[#27272A] bg-[#111114] p-4 shadow-drawer">
            {renderFilterContent(true)}
          </aside>
        </div>
      )}
    </>
  );
}
