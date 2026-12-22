import { ArrowUpRight, Bookmark, Search } from 'lucide-react';

interface NavbarProps {
  route: '/' | '/policy-methodology';
  savedCount: number;
  savedOnly: boolean;
  onNavigate: (route: '/' | '/policy-methodology') => void;
  onToggleSavedOnly: () => void;
  onQuickSearch: () => void;
  onOpenSubmitModal: () => void;
}

export function Navbar({
  route,
  savedCount,
  savedOnly,
  onNavigate,
  onToggleSavedOnly,
  onQuickSearch,
  onOpenSubmitModal,
}: NavbarProps) {
  return (
    <header className="sticky top-0 z-40 px-3 pt-3 sm:px-6 sm:pt-4">
      <div className="mx-auto flex h-[54px] max-w-[1080px] items-center justify-between gap-2 rounded-full border border-black/15 bg-white/80 px-2 pl-3.5 backdrop-blur-md shadow-[0_4px_24px_rgba(0,0,0,0.05)] sm:gap-3 sm:px-3 sm:pl-5">
        {/* Left: Custom looping geometric wordmark */}
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            onNavigate('/');
          }}
          className="group flex min-w-0 shrink-0 items-center gap-1.5 sm:gap-2 focus-visible:rounded-full"
          aria-label="BuildWhat home"
        >
          <svg
            width="22"
            height="14"
            viewBox="0 0 24 14"
            fill="none"
            aria-hidden="true"
            className="shrink-0"
          >
            <circle cx="6.5" cy="7" r="5" fill="#c4f041" stroke="#000" strokeWidth="1.75" />
            <circle cx="17.5" cy="7" r="5" fill="#000" />
          </svg>
          <span className="text-[13.5px] font-bold tracking-[-0.04em] text-black uppercase sm:text-[15px]">
            BuildWhat
          </span>
        </a>

        {/* Center: Clean minimal navigation links */}
        <nav aria-label="Primary navigation" className="hidden items-center gap-6 md:flex">
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/');
            }}
            aria-current={route === '/' ? 'page' : undefined}
            className={`text-[13.5px] font-medium tracking-[-0.02em] transition-colors hover:text-black ${
              route === '/' ? 'text-black' : 'text-black/70'
            }`}
          >
            Explorer
          </a>
          <button
            type="button"
            onClick={onQuickSearch}
            className="inline-flex items-center gap-1.5 text-[13.5px] font-medium tracking-[-0.02em] text-black/70 transition-colors hover:text-black"
          >
            <Search className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Search</span>
            <kbd className="rounded border border-black/15 bg-[#f0f0f0] px-1.5 py-0.5 font-mono text-[10px] text-black/70">
              /
            </kbd>
          </button>
          <a
            href="/policy-methodology"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/policy-methodology');
            }}
            aria-current={route === '/policy-methodology' ? 'page' : undefined}
            className={`text-[13.5px] font-medium tracking-[-0.02em] transition-colors hover:text-black ${
              route === '/policy-methodology' ? 'text-black' : 'text-black/70'
            }`}
          >
            Policy &amp; Methodology
          </a>
        </nav>

        {/* Right: Saved toggle + Loopsii signature twin-pill black CTA */}
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={onToggleSavedOnly}
            aria-pressed={savedOnly}
            aria-label={savedOnly ? 'Show all problems' : `Show saved problems (${savedCount})`}
            className={`inline-flex h-10 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border px-3 text-xs font-medium transition-colors sm:h-9 ${
              savedOnly
                ? 'border-black bg-[#c4f041] text-black'
                : 'border-black/15 bg-white text-black hover:border-black/40'
            }`}
          >
            <Bookmark
              className={`h-3.5 w-3.5 ${savedOnly ? 'fill-black text-black' : 'text-black/70'}`}
              aria-hidden="true"
            />
            <span className="hidden sm:inline">Saved</span>
            <span className="tabular-nums font-mono text-[11px] font-semibold">
              {savedCount}
            </span>
          </button>

          <button
            type="button"
            onClick={onOpenSubmitModal}
            className="twin-pill inline-flex h-10 shrink-0 items-center whitespace-nowrap rounded-full focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black sm:h-9"
          >
            <span
              className="twin-pill-arrow hidden h-9 w-9 items-center justify-center rounded-full bg-black text-white sm:inline-flex"
              aria-hidden="true"
            >
              <ArrowUpRight className="h-4 w-4" />
            </span>
            <span className="inline-flex h-10 items-center rounded-full bg-black px-3.5 text-xs font-medium tracking-[-0.01em] text-white transition-colors hover:bg-black/85 sm:h-9 sm:px-4 sm:text-[13px]">
              Submit
              <span className="hidden sm:inline">&nbsp;Problem</span>
            </span>
          </button>
        </div>
      </div>
    </header>
  );
}
