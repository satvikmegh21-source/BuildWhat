import { ArrowDown } from 'lucide-react';

interface HeroProps {
  totalProblems: number;
  totalNiches: number;
  criticalCount: number;
  onExploreClick: () => void;
}

export function Hero({ totalProblems, totalNiches, criticalCount, onExploreClick }: HeroProps) {
  return (
    <section
      id="top"
      className="relative border-b border-[var(--border)] bg-[var(--bg)]"
    >
      {/* Crisp eased hairline grid using brand color at zero alpha */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-40"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgb(39 39 42 / 0.5) 1px, rgb(39 39 42 / 0) 1px), linear-gradient(to bottom, rgb(39 39 42 / 0.5) 1px, rgb(39 39 42 / 0) 1px)',
          backgroundSize: '48px 48px',
          maskImage:
            'radial-gradient(ellipse 68% 78% at 50% 0%, rgb(9 9 11 / 1) 15%, rgb(9 9 11 / 0.65) 48%, rgb(9 9 11 / 0) 100%)',
          WebkitMaskImage:
            'radial-gradient(ellipse 68% 78% at 50% 0%, rgb(9 9 11 / 1) 15%, rgb(9 9 11 / 0.65) 48%, rgb(9 9 11 / 0) 100%)',
        }}
      />

      <div className="relative mx-auto max-w-[1440px] px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
        <div className="max-w-3xl">
          <h1 className="text-3xl font-semibold tracking-[-0.03em] text-[var(--ink)] sm:text-5xl sm:leading-[1.08]">
            Execution is cheap. Finding a real problem isn’t.
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-[var(--muted)] sm:text-lg">
            PainPoint aggregates concrete user complaints from across the internet so builders,
            indie hackers, and founders can filter by niche, severity, monetization potential, and
            build scope before writing a single line of code.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={onExploreClick}
              className="inline-flex h-11 shrink-0 items-center gap-2 whitespace-nowrap rounded-lg bg-[var(--accent)] px-5 text-sm font-medium text-[var(--ink)] transition-colors hover:bg-[var(--accent-hover)]"
            >
              <span>Explore Problems</span>
              <ArrowDown className="h-4 w-4" aria-hidden="true" />
            </button>

            <a
              href="#waitlist"
              className="inline-flex h-11 shrink-0 items-center whitespace-nowrap rounded-lg border border-[var(--border)] bg-[var(--surface)] px-5 text-sm font-medium text-[var(--ink)] transition-colors hover:border-[var(--border-strong)]"
            >
              Get Weekly Digest
            </a>
          </div>
        </div>

        <dl className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-4 border-t border-[var(--border)] pt-6 text-sm text-[var(--muted)]">
          <div className="flex items-baseline gap-2">
            <dt className="sr-only">Curated problems</dt>
            <dd className="tabular-nums text-base font-semibold text-[var(--ink)]">
              {totalProblems}
            </dd>
            <span>Curated problems</span>
          </div>
          <div className="flex items-baseline gap-2">
            <dt className="sr-only">Niches covered</dt>
            <dd className="tabular-nums text-base font-semibold text-[var(--ink)]">
              {totalNiches}
            </dd>
            <span>Niches covered</span>
          </div>
          <div className="flex items-baseline gap-2">
            <dt className="sr-only">Critical severity problems</dt>
            <dd className="tabular-nums text-base font-semibold text-[var(--signal)]">
              {criticalCount}
            </dd>
            <span>Critical severity (8–10)</span>
          </div>
          <div className="text-[var(--muted)]">
            Sourced from Reddit, X, Hacker News, G2, and App Store
          </div>
        </dl>
      </div>
    </section>
  );
}
