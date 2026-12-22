import { useEffect, useRef, useState } from 'react';
import { ArrowDown } from 'lucide-react';

const RAW_TABS = [
  {
    source: 'Example theme · AI & Automation',
    snippet: 'Agencies struggling to attribute shared LLM API spend per client workflow.',
    color: '#fa8e66',
    scatteredTransform: 'translate3d(-18px, -10px, 0) rotate(-3.5deg)',
  },
  {
    source: 'Example theme · SaaS & DevTools',
    snippet: 'Small engineering teams needing reliable webhook replay after brief deploys.',
    color: '#c4f041',
    scatteredTransform: 'translate3d(20px, -14px, 0) rotate(2.8deg)',
  },
  {
    source: 'Example theme · FinTech',
    snippet: 'Service studios tracking cash-flow gaps when Net-60 invoices slip.',
    color: '#bee7f5',
    scatteredTransform: 'translate3d(-12px, 12px, 0) rotate(-2.2deg)',
  },
  {
    source: 'Example theme · Productivity',
    snippet: 'Operators turning long meeting transcripts into concise decision lists.',
    color: '#f3bd77',
    scatteredTransform: 'translate3d(16px, 10px, 0) rotate(3deg)',
  },
];

export function SignalCollapseBand() {
  const sectionRef = useRef<HTMLElement>(null);
  const [isAligned, setIsAligned] = useState(false);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setIsAligned(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setIsAligned(true);
          }
        });
      },
      { threshold: 0.3 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      ref={sectionRef}
      aria-labelledby="signal-collapse-heading"
      className="overflow-x-clip border-b border-black/12 bg-[#f0f0f0] py-14 sm:py-20"
    >
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <p className="font-hand text-2xl font-medium text-[#314731]">Less scrolling, more signal</p>
            <h2
              id="signal-collapse-heading"
              className="mt-1 text-3xl font-semibold leading-[1.05] tracking-[-0.03em] text-black sm:text-[42px]"
            >
              Scattered tabs collapse into one filterable index.
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-black/70 sm:text-[15px]">
              Instead of bouncing across forums, review dumps, and threads for hours, BuildWhat
              normalizes noisy complaints into structured briefs scored by severity, build scope,
              and monetization potential.
            </p>
            <a
              href="#explorer"
              className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-black underline decoration-black/30 underline-offset-4 transition-colors hover:decoration-black"
            >
              <span>Jump to the live explorer</span>
              <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>

          <div className="lg:col-span-7">
            <div className="relative grid grid-cols-1 gap-3 sm:grid-cols-2">
              {RAW_TABS.map((tab, idx) => (
                <div
                  key={tab.source}
                  className="rounded-[16px] border border-black/15 bg-white p-4 shadow-soft"
                  style={{
                    transform: isAligned ? 'translate3d(0, 0, 0) rotate(0deg)' : tab.scatteredTransform,
                    opacity: isAligned ? 1 : 0.72,
                    transition: `transform 800ms cubic-bezier(0.22, 1, 0.36, 1) ${idx * 70}ms, opacity 650ms cubic-bezier(0.22, 1, 0.36, 1) ${idx * 70}ms`,
                  }}
                >
                  <div className="flex items-center gap-2 font-mono text-[10.5px] font-semibold uppercase tracking-[0.04em] text-black/70">
                    <span
                      aria-hidden="true"
                      className="h-2.5 w-2.5 rounded-[2px] border border-black/25"
                      style={{ backgroundColor: tab.color }}
                    />
                    <span>{tab.source}</span>
                  </div>
                  <p className="mt-2 text-[13.5px] leading-snug text-black/85">{tab.snippet}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
