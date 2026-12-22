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
import { getNicheColor } from '../utils/nicheTheme';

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
  getDotColor?: (option: T) => string;
}

function CheckboxGroup<T extends string>({
  title,
  idPrefix,
  options,
  selected,
  getCount,
  onToggle,
  getDotColor,
}: CheckboxGroupProps<T>) {
  return (
    <fieldset className="border-t border-black/12 pt-5 first:border-t-0 first:pt-0">
      <legend className="mb-3 font-mono text-[11px] font-semibold uppercase tracking-[0.06em] text-black/70">
        {title}
      </legend>
      <div className="space-y-1">
        {options.map((option) => {
          const isChecked = selected.includes(option);
          const count = getCount(option);
          const inputId = `${idPrefix}-${option.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
          const isEmpty = count === 0 && !isChecked;
          const swatch = getDotColor ? getDotColor(option) : undefined;

          return (
            <label
              key={option}
              htmlFor={inputId}
              className={`group flex cursor-pointer select-none items-center justify-between gap-2 rounded-lg px-2 py-1.5 text-[13.5px] transition-colors ${
                isChecked
                  ? 'bg-[#c4f041]/45 font-medium text-black'
                  : isEmpty
                    ? 'text-black/35 hover:bg-black/[0.04] hover:text-black/60'
                    : 'text-black/80 hover:bg-black/[0.04] hover:text-black'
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
                  className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-[4px] border transition-colors peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-black ${
                    isChecked
                      ? 'border-black bg-black text-[#c4f041]'
                      : 'border-black/30 bg-white group-hover:border-black'
                  }`}
                >
                  {isChecked && <Check className="h-3 w-3 stroke-[3]" />}
                </span>
                {swatch && (
                  <span
                    aria-hidden="true"
                    className="h-2 w-2 shrink-0 rounded-[2px] border border-black/25"
                    style={{ backgroundColor: swatch }}
                  />
                )}
                <span className="truncate">{option}</span>
              </span>
              <span
                className={`tabular-nums font-mono text-[11px] ${
                  isChecked ? 'font-semibold text-black' : 'text-black/65 group-hover:text-black'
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
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex items-center justify-between gap-2 pb-4">
        <div className="flex items-center gap-2">
          <h2 className="text-sm font-semibold tracking-[-0.01em] text-black">Filters</h2>
          {activeFilterCount > 0 && (
            <span className="tabular-nums rounded-full bg-black px-2 py-0.5 font-mono text-[11px] font-medium text-[#c4f041]">
              {activeFilterCount}
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          {activeFilterCount > 0 && (
            <button
              type="button"
              onClick={onResetAll}
              className="inline-flex items-center gap-1 whitespace-nowrap rounded-full border border-black/15 px-2.5 py-1 text-xs font-medium text-black/75 transition-colors hover:border-black hover:text-black"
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
              className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-black/15 bg-white text-black hover:border-black"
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
          className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-black/45"
          aria-hidden="true"
        />
        <input
          id={isMobile ? 'mobile-search' : 'desktop-search'}
          ref={isMobile ? undefined : searchInputRef}
          type="search"
          value={filters.search}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search keywords..."
          className="h-10 w-full rounded-full border border-black/15 bg-[#f7f7f7] pl-9 pr-8 text-sm text-black placeholder:text-black/40 transition-colors focus:border-black focus:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black"
        />
        {filters.search.length > 0 && (
          <button
            type="button"
            onClick={() => onSearchChange('')}
            aria-label="Clear search query"
            className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full p-0.5 text-black/45 hover:text-black"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        )}
      </div>

      <div className="custom-scrollbar min-h-0 flex-1 space-y-5 overflow-y-auto pr-1">
        <CheckboxGroup
          title="Niche / Passion"
          idPrefix={isMobile ? 'm-niche' : 'niche'}
          options={NICHES}
          selected={filters.niches}
          getCount={countNiche}
          onToggle={onToggleNiche}
          getDotColor={getNicheColor}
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
        <div className="mt-4 border-t border-black/12 pt-4">
          <button
            type="button"
            onClick={onCloseMobile}
            className="h-10 w-full rounded-full bg-black text-sm font-medium text-white transition-colors hover:bg-black/85"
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
      <aside aria-label="Filter problems" className="hidden w-[278px] shrink-0 lg:block">
        <div className="sticky top-24 flex max-h-[calc(100vh-7rem)] flex-col overflow-hidden rounded-[20px] border border-black/12 bg-white p-5 shadow-soft">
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
            className="animate-fade-in fixed inset-0 bg-black/40 backdrop-blur-[2px]"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="animate-drawer-in-left relative z-10 flex h-full w-full max-w-[320px] flex-col border-r border-black/15 bg-white p-5 shadow-drawer">
            {renderFilterContent(true)}
          </aside>
        </div>
      )}
    </>
  );
}
