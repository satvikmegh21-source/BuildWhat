interface FooterProps {
  onNavigate: (route: '/' | '/policy-methodology') => void;
}

export function Footer({ onNavigate }: FooterProps) {
  const year = new Date().getFullYear();

  return (
    <footer className="bg-[#bce6fa] px-4 py-10 sm:px-6 lg:px-8">
      <div className="relative mx-auto flex max-w-[1440px] flex-col items-start justify-between gap-6 rounded-[20px] border border-black/15 bg-white/90 px-6 py-6 backdrop-blur-sm sm:flex-row sm:items-center">
        {/* Loopsii drafting corner nodes */}
        <span aria-hidden="true" className="absolute -left-1 -top-1 h-2 w-2 bg-black" />
        <span aria-hidden="true" className="absolute -right-1 -top-1 h-2 w-2 bg-black" />
        <span aria-hidden="true" className="absolute -bottom-1 -left-1 h-2 w-2 bg-black" />
        <span aria-hidden="true" className="absolute -bottom-1 -right-1 h-2 w-2 bg-black" />

        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-black/75">
          <span className="text-sm font-bold uppercase tracking-[-0.04em] text-black">
            PainPoint
          </span>
          <span>Version 1 — localStorage persistence</span>
          <span className="tabular-nums font-mono text-black/70">© {year} PainPoint</span>
        </div>

        <nav aria-label="Footer navigation" className="flex flex-wrap items-center gap-5 text-xs font-medium text-black/80">
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/');
            }}
            className="transition-colors hover:text-black"
          >
            Explorer
          </a>
          <a
            href="/policy-methodology"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/policy-methodology');
            }}
            className="transition-colors hover:text-black"
          >
            Policy &amp; Methodology
          </a>
          <a href="#top" className="transition-colors hover:text-black">
            Back to top
          </a>
        </nav>
      </div>
    </footer>
  );
}
