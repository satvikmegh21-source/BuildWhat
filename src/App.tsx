import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Bookmark, ChevronDown, SearchX, SlidersHorizontal } from 'lucide-react';
import { ActiveFilterBar } from './components/ActiveFilterBar';
import { FilterSidebar } from './components/FilterSidebar';
import { Footer } from './components/Footer';
import { Hero } from './components/Hero';
import { Navbar } from './components/Navbar';
import { ProblemCard } from './components/ProblemCard';
import { ProblemDrawer } from './components/ProblemDrawer';
import { SubmitModal } from './components/SubmitModal';
import { WaitlistBanner } from './components/WaitlistBanner';
import { SEED_PROBLEMS } from './data/problems';
import { usePersistentInteractions } from './hooks/usePersistentInteractions';
import {
  Difficulty,
  FilterState,
  INITIAL_FILTER_STATE,
  Monetization,
  NICHES,
  Niche,
  ProblemItem,
  SeverityBucket,
  SortOption,
  SourcePlatform,
} from './types/problem';
import { countActiveFilters, filterAndSortProblems } from './utils/filters';

function toggleInArray<T>(list: T[], value: T): T[] {
  return list.includes(value) ? list.filter((item) => item !== value) : [...list, value];
}

export function App() {
  const [filters, setFilters] = useState<FilterState>(INITIAL_FILTER_STATE);
  const [sortBy, setSortBy] = useState<SortOption>('most-severe');
  const [selectedProblem, setSelectedProblem] = useState<ProblemItem | null>(null);
  const [isMobileFiltersOpen, setIsMobileFiltersOpen] = useState(false);
  const [isSubmitModalOpen, setIsSubmitModalOpen] = useState(false);

  const searchInputRef = useRef<HTMLInputElement>(null);
  const explorerRef = useRef<HTMLElement>(null);

  const { savedIds, upvotedIds, toggleSave, toggleUpvote } = usePersistentInteractions();

  const filteredProblems = useMemo(
    () => filterAndSortProblems(SEED_PROBLEMS, filters, sortBy, savedIds, upvotedIds),
    [filters, sortBy, savedIds, upvotedIds]
  );

  const activeFilterCount = useMemo(() => countActiveFilters(filters), [filters]);

  const criticalCount = useMemo(
    () => SEED_PROBLEMS.filter((p) => p.severity >= 8).length,
    []
  );

  const scrollToExplorer = useCallback(() => {
    explorerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, []);

  const handleQuickSearch = useCallback(() => {
    explorerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    if (window.innerWidth < 1024) {
      setIsMobileFiltersOpen(true);
    } else {
      window.setTimeout(() => {
        searchInputRef.current?.focus();
      }, 280);
    }
  }, []);

  const handleToggleSavedOnly = useCallback(() => {
    setFilters((prev) => ({ ...prev, savedOnly: !prev.savedOnly }));
    explorerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, []);

  const handleResetAll = useCallback(() => {
    setFilters(INITIAL_FILTER_STATE);
  }, []);

  const handleToggleNiche = useCallback((value: Niche) => {
    setFilters((prev) => ({ ...prev, niches: toggleInArray(prev.niches, value) }));
  }, []);

  const handleToggleSource = useCallback((value: SourcePlatform) => {
    setFilters((prev) => ({ ...prev, sources: toggleInArray(prev.sources, value) }));
  }, []);

  const handleToggleDifficulty = useCallback((value: Difficulty) => {
    setFilters((prev) => ({ ...prev, difficulties: toggleInArray(prev.difficulties, value) }));
  }, []);

  const handleToggleMonetization = useCallback((value: Monetization) => {
    setFilters((prev) => ({ ...prev, monetizations: toggleInArray(prev.monetizations, value) }));
  }, []);

  const handleToggleSeverity = useCallback((value: SeverityBucket) => {
    setFilters((prev) => ({ ...prev, severities: toggleInArray(prev.severities, value) }));
  }, []);

  const handleJumpToWaitlist = useCallback(() => {
    const el = document.getElementById('waitlist');
    el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    window.setTimeout(() => {
      document.getElementById('waitlist-email')?.focus();
    }, 320);
  }, []);

  // Global keyboard shortcuts: `/` focuses search, `Esc` closes mobile filter drawer
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const isTyping =
        target?.tagName === 'INPUT' ||
        target?.tagName === 'TEXTAREA' ||
        target?.tagName === 'SELECT' ||
        target?.isContentEditable;

      if (event.key === '/' && !isTyping && !selectedProblem && !isSubmitModalOpen) {
        event.preventDefault();
        handleQuickSearch();
      }

      if (event.key === 'Escape' && isMobileFiltersOpen) {
        setIsMobileFiltersOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleQuickSearch, isMobileFiltersOpen, isSubmitModalOpen, selectedProblem]);

  return (
    <div className="flex min-h-[100svh] flex-col bg-[#09090B] text-[#FAFAFA]">
      <Navbar
        savedCount={savedIds.size}
        savedOnly={filters.savedOnly}
        onToggleSavedOnly={handleToggleSavedOnly}
        onQuickSearch={handleQuickSearch}
        onOpenSubmitModal={() => setIsSubmitModalOpen(true)}
      />

      <main className="flex-1">
        <Hero
          totalProblems={SEED_PROBLEMS.length}
          totalNiches={NICHES.length}
          criticalCount={criticalCount}
          onExploreClick={scrollToExplorer}
        />

        <section
          id="explorer"
          ref={explorerRef}
          aria-label="Problem explorer"
          className="scroll-mt-16 mx-auto max-w-[1440px] px-4 py-10 sm:px-6 lg:px-8 lg:py-12"
        >
          <div className="flex items-start gap-7 lg:items-stretch">
            <FilterSidebar
              problems={SEED_PROBLEMS}
              filters={filters}
              savedIds={savedIds}
              searchInputRef={searchInputRef}
              onSearchChange={(value) => setFilters((prev) => ({ ...prev, search: value }))}
              onToggleNiche={handleToggleNiche}
              onToggleSource={handleToggleSource}
              onToggleDifficulty={handleToggleDifficulty}
              onToggleMonetization={handleToggleMonetization}
              onToggleSeverity={handleToggleSeverity}
              onResetAll={handleResetAll}
              activeFilterCount={activeFilterCount}
              isMobileOpen={isMobileFiltersOpen}
              onCloseMobile={() => setIsMobileFiltersOpen(false)}
            />

            <div className="min-w-0 flex-1">
              {/* Top Explorer Toolbar */}
              <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setIsMobileFiltersOpen(true)}
                    className="inline-flex h-9 items-center gap-2 whitespace-nowrap rounded-lg border border-[#27272A] bg-[#111114] px-3 text-sm font-medium text-[#FAFAFA] hover:border-[#3F3F46] lg:hidden"
                  >
                    <SlidersHorizontal className="h-4 w-4 text-[#A1A1AA]" aria-hidden="true" />
                    <span>Filters</span>
                    {activeFilterCount > 0 && (
                      <span className="tabular-nums rounded-full bg-[#6366F1]/25 px-1.5 py-0.5 text-[11px] font-medium text-[#C7D2FE]">
                        {activeFilterCount}
                      </span>
                    )}
                  </button>

                  <p className="text-sm text-[#A1A1AA]" aria-live="polite">
                    Showing{' '}
                    <span className="tabular-nums font-semibold text-[#FAFAFA]">
                      {filteredProblems.length}
                    </span>{' '}
                    of{' '}
                    <span className="tabular-nums font-medium text-[#D4D4D8]">
                      {SEED_PROBLEMS.length}
                    </span>{' '}
                    {SEED_PROBLEMS.length === 1 ? 'problem' : 'problems'}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() =>
                      setFilters((prev) => ({ ...prev, savedOnly: !prev.savedOnly }))
                    }
                    aria-pressed={filters.savedOnly}
                    className={`inline-flex h-9 items-center gap-1.5 whitespace-nowrap rounded-lg border px-3 text-sm font-medium transition-colors ${
                      filters.savedOnly
                        ? 'border-[#10B981]/60 bg-[#10B981]/15 text-[#6EE7B7]'
                        : 'border-[#27272A] bg-[#111114] text-[#D4D4D8] hover:border-[#3F3F46] hover:text-[#FAFAFA]'
                    }`}
                  >
                    <Bookmark
                      className={`h-3.5 w-3.5 ${filters.savedOnly ? 'fill-[#10B981] text-[#10B981]' : 'text-[#A1A1AA]'}`}
                      aria-hidden="true"
                    />
                    <span>Saved Only</span>
                  </button>

                  <div className="relative">
                    <label htmlFor="sort-problems" className="sr-only">
                      Sort problems
                    </label>
                    <select
                      id="sort-problems"
                      value={sortBy}
                      onChange={(e) => setSortBy(e.target.value as SortOption)}
                      className="h-9 appearance-none rounded-lg border border-[var(--border)] bg-[var(--surface)] pl-3 pr-9 text-sm font-medium text-[var(--ink)] transition-colors hover:border-[var(--border-strong)] focus:border-[var(--accent)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
                    >
                      <option value="most-severe">Sort: Most Severe</option>
                      <option value="highest-monetization">Sort: Highest Monetization</option>
                      <option value="easiest-to-build">Sort: Easiest to Build</option>
                      <option value="most-upvoted">Sort: Most Upvoted</option>
                    </select>
                    <ChevronDown
                      className="pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#A1A1AA]"
                      aria-hidden="true"
                    />
                  </div>
                </div>
              </div>

              <ActiveFilterBar
                filters={filters}
                onRemoveSearch={() => setFilters((prev) => ({ ...prev, search: '' }))}
                onRemoveSavedOnly={() => setFilters((prev) => ({ ...prev, savedOnly: false }))}
                onRemoveNiche={handleToggleNiche}
                onRemoveSource={handleToggleSource}
                onRemoveDifficulty={handleToggleDifficulty}
                onRemoveMonetization={handleToggleMonetization}
                onRemoveSeverity={handleToggleSeverity}
                onResetAll={handleResetAll}
              />

              {filteredProblems.length > 0 ? (
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
                  {filteredProblems.map((problem) => (
                    <ProblemCard
                      key={problem.id}
                      problem={problem}
                      isSaved={savedIds.has(problem.id)}
                      isUpvoted={upvotedIds.has(problem.id)}
                      onSelect={setSelectedProblem}
                      onToggleSave={toggleSave}
                      onToggleUpvote={toggleUpvote}
                    />
                  ))}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#27272A] bg-[#111114] px-6 py-20 text-center">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-[#27272A] bg-[#09090B] text-[#A1A1AA]">
                    <SearchX className="h-6 w-6" aria-hidden="true" />
                  </div>
                  <h3 className="mt-4 text-base font-semibold text-[#FAFAFA]">
                    No matching problems found
                  </h3>
                  <p className="mt-1.5 max-w-sm text-sm text-[#A1A1AA]">
                    {filters.savedOnly && savedIds.size === 0
                      ? 'You have not bookmarked any problems yet. Save a few cards to build your shortlist.'
                      : 'Try removing a filter or broadening your search term to explore more validated pain points.'}
                  </p>
                  <button
                    type="button"
                    onClick={handleResetAll}
                    className="mt-6 inline-flex h-10 items-center whitespace-nowrap rounded-lg bg-[#6366F1] px-4 text-sm font-medium text-[#FAFAFA] transition-colors hover:bg-[#5254E8]"
                  >
                    Clear Filters
                  </button>
                </div>
              )}
            </div>
          </div>
        </section>

        <WaitlistBanner />
      </main>

      <Footer />

      <ProblemDrawer
        problem={selectedProblem}
        isSaved={selectedProblem ? savedIds.has(selectedProblem.id) : false}
        isUpvoted={selectedProblem ? upvotedIds.has(selectedProblem.id) : false}
        onClose={() => setSelectedProblem(null)}
        onToggleSave={toggleSave}
        onToggleUpvote={toggleUpvote}
      />

      <SubmitModal
        isOpen={isSubmitModalOpen}
        onClose={() => setIsSubmitModalOpen(false)}
        onJumpToWaitlist={handleJumpToWaitlist}
      />
    </div>
  );
}

export default App;
