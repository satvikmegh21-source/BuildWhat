import { Bookmark, Search } from 'lucide-react';

interface NavbarProps {
  savedCount: number;
  savedOnly: boolean;
  onToggleSavedOnly: () => void;
  onQuickSearch: () => void;
  onOpenSubmitModal: () => void;
}

export function Navbar({
  savedCount,
  savedOnly,
  onToggleSavedOnly,
  onQuickSearch,
  onOpenSubmitModal,
}: NavbarProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-[#27272A] bg-[#09090B]/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <a
          href="#top"
          className="group flex min-w-0 items-center gap-2.5 focus-visible:rounded-md"
          aria-label="PainPoint home"
        >
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#3F3F46] bg-[#111114] text-[#6366F1] transition-colors group-hover:border-[#6366F1]/60">
            <svg
              width="16"
              height="16"
              viewBox="0 0 16 16"
              fill="none"
              aria-hidden="true"
            >
              <rect x="2" y="2" width="5" height="5" rx="1.2" fill="currentColor" />
              <rect x="9" y="2" width="5" height="5" rx="1.2" fill="currentColor" fillOpacity="0.45" />
              <rect x="2" y="9" width="5" height="5" rx="1.2" fill="currentColor" fillOpacity="0.45" />
              <circle cx="11.5" cy="11.5" r="2.5" stroke="#10B981" strokeWidth="1.5" />
            </svg>
          </span>
          <div className="flex min-w-0 flex-col">
            <span className="truncate text-[15px] font-semibold tracking-tight text-[#FAFAFA]">
              PainPoint
            </span>
            <span className="hidden truncate text-[11px] leading-none text-[#A1A1AA] sm:block">
              Curated problem discovery
            </span>
          </div>
        </a>

        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          <button
            type="button"
            onClick={onQuickSearch}
            className="hidden h-9 items-center gap-2 whitespace-nowrap rounded-lg border border-[#27272A] bg-[#111114] px-3 text-sm text-[#A1A1AA] transition-colors hover:border-[#3F3F46] hover:text-[#FAFAFA] md:inline-flex"
            aria-label="Focus problem search"
          >
            <Search className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Search problems</span>
            <kbd className="ml-2 rounded border border-[#27272A] bg-[#09090B] px-1.5 py-0.5 font-mono text-[10px] text-[#A1A1AA]">
              /
            </kbd>
          </button>

          <button
            type="button"
            onClick={onToggleSavedOnly}
            aria-pressed={savedOnly}
            aria-label={savedOnly ? 'Show all problems' : `Show saved problems (${savedCount})`}
            className={`inline-flex h-9 items-center gap-2 whitespace-nowrap rounded-lg border px-3 text-sm font-medium transition-colors ${
              savedOnly
                ? 'border-[#6366F1] bg-[#6366F1]/15 text-[#FAFAFA]'
                : 'border-[#27272A] bg-[#111114] text-[#FAFAFA] hover:border-[#3F3F46]'
            }`}
          >
            <Bookmark
              className={`h-3.5 w-3.5 ${savedOnly ? 'fill-[#6366F1] text-[#6366F1]' : 'text-[#A1A1AA]'}`}
              aria-hidden="true"
            />
            <span className="hidden sm:inline">Saved</span>
            <span className="tabular-nums rounded bg-[#09090B] px-1.5 py-0.5 text-xs text-[#FAFAFA]">
              {savedCount}
            </span>
          </button>

          <button
            type="button"
            onClick={onOpenSubmitModal}
            className="inline-flex h-9 items-center whitespace-nowrap rounded-full border border-[#6366F1]/40 bg-[#6366F1]/10 px-3.5 text-xs font-medium text-[#C7D2FE] transition-colors hover:border-[#6366F1] hover:bg-[#6366F1]/20 sm:text-sm"
          >
            <span>Submit Problem</span>
            <span className="ml-1.5 hidden rounded-full bg-[#09090B]/70 px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-wide text-[#A1A1AA] lg:inline">
              V2 Soon
            </span>
          </button>
        </div>
      </div>
    </header>
  );
}
