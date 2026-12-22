import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Bookmark, ChevronDown, SearchX, SlidersHorizontal } from 'lucide-react';
import { ActiveFilterBar } from './components/ActiveFilterBar';
import { FilterSidebar } from './components/FilterSidebar';
import { Footer } from './components/Footer';
import { Hero } from './components/Hero';
import { LoopRibbon } from './components/LoopRibbon';
import { Navbar } from './components/Navbar';
import { PreloaderGate } from './components/PreloaderGate';
import { ProblemCard } from './components/ProblemCard';
import { ProblemDrawer } from './components/ProblemDrawer';
import { SeoHead } from './components/SeoHead';
import { SignalCollapseBand } from './components/SignalCollapseBand';
import { SubmitModal } from './components/SubmitModal';
import { WaitlistBanner } from './components/WaitlistBanner';
import { WorkflowStepper } from './components/WorkflowStepper';
import { usePersistentInteractions } from './hooks/usePersistentInteractions';
import { AppRoute } from './lib/seo';
import { AdminPage } from './pages/AdminPage';
import { PolicyMethodologyPage } from './pages/PolicyMethodologyPage';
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

function getCurrentRoute(): AppRoute {
  if (typeof window === 'undefined') return '/';
  if (window.location.pathname === '/policy-methodology') return '/policy-methodology';
  if (window.location.pathname === '/admin') return '/admin';
  return '/';
}

interface BuildWhatShellProps {
  problems: ProblemItem[];
}

function BuildWhatShell({ problems }: BuildWhatShellProps) {
  const [route, setRoute] = useState<AppRoute>(getCurrentRoute);
  const [filters, setFilters] = useState<FilterState>(INITIAL_FILTER_STATE);
  const [sortBy, setSortBy] = useState<SortOption>('most-severe');
  const [selectedProblem, setSelectedProblem] = useState<ProblemItem | null>(null);
  const [isMobileFiltersOpen, setIsMobileFiltersOpen] = useState(false);
  const [isSubmitModalOpen, setIsSubmitModalOpen] = useState(false);

  const searchInputRef = useRef<HTMLInputElement>(null);
  const explorerRef = useRef<HTMLElement>(null);

  const { savedIds, upvotedIds, toggleSave, toggleUpvote } = usePersistentInteractions(problems);

  const filteredProblems = useMemo(
    () => filterAndSortProblems(problems, filters, sortBy, savedIds, upvotedIds),
    [problems, filters, sortBy, savedIds, upvotedIds]
  );

  const activeFilterCount = useMemo(() => countActiveFilters(filters), [filters]);

  const criticalCount = useMemo(
    () => problems.filter((p) => p.severity >= 8).length,
    [problems]
  );

  const navigate = useCallback((nextRoute: AppRoute) => {
    setRoute(nextRoute);
    if (window.location.pathname !== nextRoute) {
      window.history.pushState({}, '', nextRoute);
    }
    setSelectedProblem(null);
    setIsMobileFiltersOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  useEffect(() => {
    const handlePopState = () => {
      setRoute(getCurrentRoute());
      setSelectedProblem(null);
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const scrollToExplorer = useCallback(() => {
    explorerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, []);

  const handleQuickSearch = useCallback(() => {
    if (route !== '/') {
      navigate('/');
      window.setTimeout(() => {
        explorerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        searchInputRef.current?.focus();
      }, 280);
      return;
    }

    explorerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    if (window.innerWidth < 1024) {
      setIsMobileFiltersOpen(true);
    } else {
      window.setTimeout(() => {
        searchInputRef.current?.focus();
      }, 280);
    }
  }, [navigate, route]);

  const handleToggleSavedOnly = useCallback(() => {
    if (route !== '/') navigate('/');
    setFilters((prev) => ({ ...prev, savedOnly: !prev.savedOnly }));
    window.setTimeout(() => {
      explorerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 60);
  }, [navigate, route]);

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
    if (route !== '/') {
      navigate('/');
      window.setTimeout(() => {
        document.getElementById('waitlist')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        document.getElementById('waitlist-email')?.focus();
      }, 320);
      return;
    }
    const el = document.getElementById('waitlist');
    el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    window.setTimeout(() => {
      document.getElementById('waitlist-email')?.focus();
    }, 320);
  }, [navigate, route]);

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
    <div className="flex min-h-[100svh] flex-col bg-[#f0f0f0] text-black">
      <SeoHead route={route} problems={problems} hasActiveFilters={activeFilterCount > 0} />

      <Navbar
        route={route}
        savedCount={savedIds.size}
        savedOnly={filters.savedOnly}
        onNavigate={navigate}
        onToggleSavedOnly={handleToggleSavedOnly}
        onQuickSearch={handleQuickSearch}
        onOpenSubmitModal={() => setIsSubmitModalOpen(true)}
      />

      <main className="flex-1">
        {route === '/admin' ? (
          <AdminPage onBackToExplorer={() => navigate('/')} />
        ) : route === '/policy-methodology' ? (
          <PolicyMethodologyPage onBackToExplorer={() => navigate('/')} />
        ) : (
          <>
            <Hero
              totalProblems={problems.length}
              totalNiches={NICHES.length}
              criticalCount={criticalCount}
              onExploreClick={scrollToExplorer}
            />

            <LoopRibbon />

            <SignalCollapseBand />

            <WorkflowStepper />

            {/* Concise "How we score" transparency band */}
            <section
              id="how-we-score"
              aria-labelledby="how-we-score-heading"
              className="border-b border-black/12 bg-[#f7f7f7] py-10"
            >
              <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
                <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
                  <h2
                    id="how-we-score-heading"
                    className="text-xl font-semibold tracking-[-0.02em] text-black"
                  >
                    How we score
                  </h2>
                  <a
                    href="/policy-methodology#scoring"
                    onClick={(e) => {
                      e.preventDefault();
                      navigate('/policy-methodology');
                    }}
                    className="text-xs font-medium text-black/75 underline decoration-black/30 underline-offset-4 transition-colors hover:text-black hover:decoration-black"
                  >
                    Full rubric &amp; methodology
                  </a>
                </div>
                <dl className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <div className="rounded-[14px] border border-black/12 bg-white p-4">
                    <dt className="font-mono text-[11px] font-semibold uppercase tracking-[0.04em] text-black/70">
                      Severity (1–10)
                    </dt>
                    <dd className="mt-1 text-xs leading-relaxed text-black/75">
                      Critical (8–10) signals direct revenue loss or blockers; Moderate (5–7) is
                      weekly friction; Minor (1–4) is convenience polish.
                    </dd>
                  </div>
                  <div className="rounded-[14px] border border-black/12 bg-white p-4">
                    <dt className="font-mono text-[11px] font-semibold uppercase tracking-[0.04em] text-black/70">
                      Build Difficulty
                    </dt>
                    <dd className="mt-1 text-xs leading-relaxed text-black/75">
                      Weekend Project (2–3 day single workflow), 1–2 Weeks (integrations or auth),
                      or 1+ Month (multi-tenant or compliance scope).
                    </dd>
                  </div>
                  <div className="rounded-[14px] border border-black/12 bg-white p-4">
                    <dt className="font-mono text-[11px] font-semibold uppercase tracking-[0.04em] text-black/70">
                      Monetization Potential
                    </dt>
                    <dd className="mt-1 text-xs leading-relaxed text-black/75">
                      High B2B/SaaS (budget owner, $49–$500+/mo), Medium Micro-SaaS ($9–$49/mo), or
                      Low (free/freemium utility). V1 scores are editorial estimates.
                    </dd>
                  </div>
                </dl>
              </div>
            </section>

            <section
              id="explorer"
              ref={explorerRef}
              aria-label="Problem explorer"
              className="scroll-mt-20 mx-auto max-w-[1440px] px-4 py-12 sm:px-6 lg:px-8 lg:py-16"
            >
              <div className="mb-8 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
                <div>
                  <p className="font-hand text-2xl font-medium text-[#314731]">
                    Filter &amp; compare
                  </p>
                  <h2 className="text-3xl font-semibold tracking-[-0.03em] text-black sm:text-[42px] sm:leading-none">
                    Browse curated problems.
                  </h2>
                </div>
                <p className="text-sm text-black/70" aria-live="polite">
                  Showing{' '}
                  <span className="tabular-nums font-mono font-semibold text-black">
                    {filteredProblems.length}
                  </span>{' '}
                  of{' '}
                  <span className="tabular-nums font-mono font-medium text-black/85">
                    {problems.length}
                  </span>{' '}
                  {problems.length === 1 ? 'problem' : 'problems'}
                </p>
              </div>

              <div className="flex items-start gap-7 lg:items-stretch">
                <FilterSidebar
                  problems={problems}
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
                  {/* Explorer Toolbar */}
                  <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <button
                        type="button"
                        onClick={() => setIsMobileFiltersOpen(true)}
                        className="inline-flex h-9 shrink-0 items-center gap-2 whitespace-nowrap rounded-full border border-black/15 bg-white px-4 text-sm font-medium text-black hover:border-black lg:hidden"
                      >
                        <SlidersHorizontal className="h-4 w-4 text-black/75" aria-hidden="true" />
                        <span>Filters</span>
                        {activeFilterCount > 0 && (
                          <span className="tabular-nums rounded-full bg-black px-1.5 py-0.5 font-mono text-[10px] font-medium text-[#c4f041]">
                            {activeFilterCount}
                          </span>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          setFilters((prev) => ({ ...prev, savedOnly: !prev.savedOnly }))
                        }
                        aria-pressed={filters.savedOnly}
                        className={`inline-flex h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border px-4 text-sm font-medium transition-colors ${
                          filters.savedOnly
                            ? 'border-black bg-[#c4f041] text-black'
                            : 'border-black/15 bg-white text-black hover:border-black'
                        }`}
                      >
                        <Bookmark
                          className={`h-3.5 w-3.5 ${filters.savedOnly ? 'fill-black text-black' : 'text-black/70'}`}
                          aria-hidden="true"
                        />
                        <span>Saved Only</span>
                      </button>
                    </div>

                    <div className="relative">
                      <label htmlFor="sort-problems" className="sr-only">
                        Sort problems
                      </label>
                      <select
                        id="sort-problems"
                        value={sortBy}
                        onChange={(e) => setSortBy(e.target.value as SortOption)}
                        className="h-9 appearance-none rounded-full border border-black/15 bg-white pl-4 pr-9 text-sm font-medium text-black transition-colors hover:border-black focus:border-black focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black"
                      >
                        <option value="most-severe">Sort: Most Severe</option>
                        <option value="highest-monetization">Sort: Highest Monetization</option>
                        <option value="easiest-to-build">Sort: Easiest to Build</option>
                        <option value="most-upvoted">Sort: Most Upvoted</option>
                      </select>
                      <ChevronDown
                        className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-black/70"
                        aria-hidden="true"
                      />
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
                    <div className="graph-paper flex flex-col items-center justify-center rounded-[20px] border border-dashed border-black/25 bg-white px-6 py-20 text-center">
                      <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-black/15 bg-[#f0f0f0] text-black">
                        <SearchX className="h-6 w-6" aria-hidden="true" />
                      </div>
                      <h3 className="mt-4 text-lg font-semibold text-black">
                        No matching problems found
                      </h3>
                      <p className="mt-1.5 max-w-sm text-sm text-black/70">
                        {filters.savedOnly && savedIds.size === 0
                          ? 'You have not bookmarked any problems yet. Save a few cards to build your shortlist.'
                          : 'Try removing a filter or broadening your search term to explore more curated briefs.'}
                      </p>
                      <button
                        type="button"
                        onClick={handleResetAll}
                        className="mt-6 inline-flex h-10 items-center whitespace-nowrap rounded-full bg-black px-5 text-sm font-medium text-white transition-colors hover:bg-black/85"
                      >
                        Clear Filters
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </section>

            <WaitlistBanner />
          </>
        )}
      </main>

      <Footer onNavigate={navigate} />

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

export function App() {
  return <PreloaderGate>{(problems) => <BuildWhatShell problems={problems} />}</PreloaderGate>;
}

export default App;
