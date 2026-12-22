import { ArrowUpRight } from 'lucide-react';

interface HeroProps {
  totalProblems: number;
  totalNiches: number;
  criticalCount: number;
  onExploreClick: () => void;
}

/* Signature Loopsii-inspired Bauhaus geometric tile band */
function BauhausTileBand() {
  const tiles = [
    // Row 1
    { bg: '#c4f041', shape: 'circle', fg: '#000000' },
    { bg: '#ffffff', shape: 'quarter-br', fg: '#fa8e66' },
    { bg: '#bce6fa', shape: 'diamond', fg: '#000000' },
    { bg: '#f3bd77', shape: 'half-bottom', fg: '#ffffff' },
    { bg: '#ffffff', shape: 'square-dot', fg: '#c4f041' },
    { bg: '#aac2aa', shape: 'quarter-tl', fg: '#000000' },
    { bg: '#fa8e66', shape: 'circle', fg: '#e0f661' },
    { bg: '#9ec3d5', shape: 'half-top', fg: '#000000' },
    { bg: '#e0f661', shape: 'leaf', fg: '#547354' },
    // Row 2
    { bg: '#ffffff', shape: 'half-right', fg: '#9ec3d5' },
    { bg: '#000000', shape: 'circle', fg: '#c4f041' },
    { bg: '#f3bd77', shape: 'quarter-tr', fg: '#fa8e66' },
    { bg: '#ffffff', shape: 'diamond', fg: '#bce6fa' },
    { bg: '#c4f041', shape: 'quarter-bl', fg: '#000000' },
    { bg: '#fa8e66', shape: 'square-dot', fg: '#ffffff' },
    { bg: '#bce6fa', shape: 'half-left', fg: '#547354' },
    { bg: '#aac2aa', shape: 'circle', fg: '#ffffff' },
    { bg: '#ffffff', shape: 'quarter-br', fg: '#000000' },
  ];

  return (
    <div className="relative mt-10 border border-black/15 bg-white">
      {/* 4 sharp black corner-node squares (Loopsii drafting motif) */}
      <span aria-hidden="true" className="absolute -left-1 -top-1 h-2 w-2 bg-black" />
      <span aria-hidden="true" className="absolute -right-1 -top-1 h-2 w-2 bg-black" />
      <span aria-hidden="true" className="absolute -bottom-1 -left-1 h-2 w-2 bg-black" />
      <span aria-hidden="true" className="absolute -bottom-1 -right-1 h-2 w-2 bg-black" />

      {/* Micro uppercase metadata bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-black/12 px-4 py-2 font-mono text-[10.5px] font-medium uppercase tracking-[0.06em] text-black/70">
        <span>Reddit</span>
        <span>X / Twitter</span>
        <span>Hacker News</span>
        <span>G2 Reviews</span>
        <span>App Store</span>
      </div>

      {/* Geometric tile grid */}
      <div className="grid grid-cols-6 sm:grid-cols-9">
        {tiles.map((tile, idx) => (
          <div
            key={idx}
            aria-hidden="true"
            className={`relative aspect-square overflow-hidden border-b border-r border-black/10 ${
              idx >= 12 ? 'hidden sm:block' : ''
            }`}
            style={{ backgroundColor: tile.bg }}
          >
            <svg viewBox="0 0 60 60" className="h-full w-full block">
              {tile.shape === 'circle' && <circle cx="30" cy="30" r="18" fill={tile.fg} />}
              {tile.shape === 'quarter-br' && <path d="M60 0 A60 60 0 0 0 0 60 L60 60 Z" fill={tile.fg} />}
              {tile.shape === 'quarter-tl' && <path d="M0 60 A60 60 0 0 0 60 0 L0 0 Z" fill={tile.fg} />}
              {tile.shape === 'quarter-tr' && <path d="M0 0 A60 60 0 0 1 60 60 L60 0 Z" fill={tile.fg} />}
              {tile.shape === 'quarter-bl' && <path d="M0 0 A60 60 0 0 1 60 60 L0 60 Z" fill={tile.fg} />}
              {tile.shape === 'half-bottom' && <path d="M0 60 A30 30 0 0 1 60 60 Z" fill={tile.fg} />}
              {tile.shape === 'half-top' && <path d="M0 0 A30 30 0 0 0 60 0 Z" fill={tile.fg} />}
              {tile.shape === 'half-right' && <path d="M60 0 A30 30 0 0 0 60 60 Z" fill={tile.fg} />}
              {tile.shape === 'half-left' && <path d="M0 0 A30 30 0 0 1 0 60 Z" fill={tile.fg} />}
              {tile.shape === 'diamond' && <polygon points="30,8 52,30 30,52 8,30" fill={tile.fg} />}
              {tile.shape === 'square-dot' && (
                <>
                  <rect x="14" y="14" width="32" height="32" rx="4" fill={tile.fg} />
                  <circle cx="30" cy="30" r="6" fill={tile.bg} />
                </>
              )}
              {tile.shape === 'leaf' && (
                <path d="M12 48 C12 20, 28 12, 48 12 C48 34, 34 48, 12 48 Z" fill={tile.fg} />
              )}
            </svg>
          </div>
        ))}
      </div>
    </div>
  );
}

export function Hero({ totalProblems, totalNiches, criticalCount, onExploreClick }: HeroProps) {
  return (
    <section
      id="top"
      className="relative border-b border-black/15"
      style={{
        background:
          'linear-gradient(to bottom, rgb(190 231 245 / 0.65) 0%, rgb(190 231 245 / 0.32) 48%, rgb(240 240 240 / 1) 100%)',
      }}
    >
      <div className="graph-paper absolute inset-0 opacity-60 pointer-events-none" aria-hidden="true" />
      <div className="relative mx-auto max-w-[1440px] px-4 pb-12 pt-10 sm:px-6 sm:pb-16 sm:pt-14 lg:px-8">
        {/* Split editorial headline row (left display H1 + right subhead & CTA) */}
        <div className="grid grid-cols-1 items-end gap-8 lg:grid-cols-12">
          <div className="reveal-up lg:col-span-7" style={{ animationDelay: '40ms' }}>
            <p className="font-hand mb-2 text-2xl font-medium text-[#314731] sm:text-[28px]">
              Curated problem index for builders
            </p>
            <h1 className="text-[40px] font-semibold leading-[0.98] tracking-[-0.04em] text-black sm:text-[62px] lg:text-[72px]">
              Execution is cheap. Finding a real problem isn’t.
            </h1>
          </div>

          <div className="reveal-up lg:col-span-5 lg:pl-8" style={{ animationDelay: '160ms' }}>
            <p className="max-w-md text-[15px] leading-relaxed text-black/70 sm:text-[17px]">
              Version 1 features {totalProblems} curated, illustrative problem briefs across{' '}
              {totalNiches} niches so builders can filter by severity, monetization, and build
              scope — with live source ingestion planned for V2.
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={onExploreClick}
                className="twin-pill inline-flex h-11 shrink-0 items-center whitespace-nowrap rounded-full"
              >
                <span
                  className="twin-pill-arrow inline-flex h-11 w-11 items-center justify-center rounded-full bg-black text-white"
                  aria-hidden="true"
                >
                  <ArrowUpRight className="h-4 w-4" />
                </span>
                <span className="inline-flex h-11 items-center rounded-full bg-black px-5 text-sm font-medium text-white transition-colors hover:bg-black/85">
                  Explore Problems
                </span>
              </button>

              <span className="font-hand text-2xl text-black/65">
                {totalProblems} ready to browse
              </span>
            </div>
          </div>
        </div>

        <BauhausTileBand />

        {/* Architectural stats row with solid black square markers */}
        <dl className="mt-8 grid grid-cols-2 gap-4 sm:flex sm:flex-wrap sm:items-center sm:gap-x-10 sm:gap-y-3">
          <div className="flex items-center gap-2.5 text-sm">
            <span aria-hidden="true" className="h-2 w-2 bg-black" />
            <dt className="sr-only">Curated problems</dt>
            <dd className="tabular-nums font-mono text-base font-semibold text-black">
              {totalProblems}
            </dd>
            <span className="text-black/65">Curated problems</span>
          </div>

          <div className="flex items-center gap-2.5 text-sm">
            <span aria-hidden="true" className="h-2 w-2 bg-[#c4f041] ring-1 ring-black" />
            <dt className="sr-only">Niches covered</dt>
            <dd className="tabular-nums font-mono text-base font-semibold text-black">
              {totalNiches}
            </dd>
            <span className="text-black/65">Niches covered</span>
          </div>

          <div className="flex items-center gap-2.5 text-sm">
            <span aria-hidden="true" className="h-2 w-2 bg-[#fa8e66] ring-1 ring-black" />
            <dt className="sr-only">Critical severity problems</dt>
            <dd className="tabular-nums font-mono text-base font-semibold text-black">
              {criticalCount}
            </dd>
            <span className="text-black/65">Critical severity (8–10)</span>
          </div>
        </dl>
      </div>
    </section>
  );
}
