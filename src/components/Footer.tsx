interface FooterProps {
  onNavigate: (route: '/' | '/policy-methodology') => void;
}

export function Footer({ onNavigate }: FooterProps) {
  const year = new Date().getFullYear();

  return (
    <footer className="bg-[#bce6fa] py-10">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="relative flex w-full min-w-0 flex-col items-start justify-between gap-4 rounded-[20px] border border-black/15 bg-white/90 px-5 py-5 backdrop-blur-sm sm:flex-row sm:flex-wrap sm:items-center sm:px-6 sm:py-6">
          {/* Loopsii drafting corner nodes */}
          <span aria-hidden="true" className="absolute -left-1 -top-1 h-2 w-2 bg-black" />
          <span aria-hidden="true" className="absolute -right-1 -top-1 h-2 w-2 bg-black" />
          <span aria-hidden="true" className="absolute -bottom-1 -left-1 h-2 w-2 bg-black" />
          <span aria-hidden="true" className="absolute -bottom-1 -right-1 h-2 w-2 bg-black" />

          <div className="flex min-w-0 flex-wrap items-center gap-x-5 gap-y-2 text-xs text-black/75">
            <span className="text-sm font-bold uppercase tracking-[-0.04em] text-black">
              BuildWhat
            </span>
            <span>Version 1 — 24 curated briefs · localStorage</span>
            <span className="tabular-nums font-mono text-black/70">© {year} BuildWhat</span>
          </div>

          <nav
            aria-label="Footer navigation"
            className="flex min-w-0 flex-wrap items-center gap-4 text-xs font-medium text-black/80"
          >
            <a
              href="/"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/');
              }}
              className="whitespace-nowrap transition-colors hover:text-black"
            >
              Explorer
            </a>
            <a
              href="/policy-methodology"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/policy-methodology');
              }}
              className="whitespace-nowrap transition-colors hover:text-black"
            >
              Policy &amp; Methodology
            </a>
            <a href="#top" className="whitespace-nowrap transition-colors hover:text-black">
              Back to top
            </a>
          </nav>
        </div>
      </div>
    </footer>
  );
}
