export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-[var(--border)] bg-[var(--bg)]">
      <div className="mx-auto grid max-w-[1440px] grid-cols-1 gap-8 px-4 py-10 text-sm sm:grid-cols-3 sm:px-6 lg:px-8">
        <div>
          <span className="font-semibold text-[var(--ink)]">PainPoint</span>
          <p className="mt-2 max-w-xs text-xs leading-relaxed text-[var(--muted)]">
            Version 1 runs locally in your browser with a curated 24-problem dataset and
            localStorage persistence.
          </p>
        </div>

        <nav aria-label="Footer navigation" className="flex flex-col gap-2 text-xs text-[var(--muted)]">
          <span className="font-semibold text-[var(--ink)]">Navigate</span>
          <a href="#explorer" className="w-fit transition-colors hover:text-[var(--ink)]">
            Problem Explorer
          </a>
          <a href="#waitlist" className="w-fit transition-colors hover:text-[var(--ink)]">
            Weekly Digest
          </a>
          <a href="#top" className="w-fit transition-colors hover:text-[var(--ink)]">
            Back to top
          </a>
        </nav>

        <div className="flex flex-col gap-2 text-xs text-[var(--muted)] sm:items-end">
          <span className="font-semibold text-[var(--ink)]">Status</span>
          <span>V2 roadmap: live scrapers, accounts, and submissions.</span>
          <span className="tabular-nums text-[#71717A]">© {year} PainPoint</span>
        </div>
      </div>
    </footer>
  );
}
