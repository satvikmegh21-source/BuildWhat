import { useState } from 'react';

interface WorkflowStep {
  index: string;
  label: string;
  title: string;
  summary: string;
  color: string;
  bullets: string[];
  previewLabel: string;
  previewValue: string;
  previewNote: string;
}

const STEPS: WorkflowStep[] = [
  {
    index: '01/04',
    label: 'Sourcing',
    title: 'Gather recurring friction across five public channels.',
    summary:
      'Every problem begins with concrete complaints posted where operators, founders, and buyers already vent.',
    color: '#bee7f5',
    bullets: [
      'Reddit niche threads & megathreads',
      'X / Twitter founder & builder breakdowns',
      'Hacker News production post-mortems',
      'G2 & App Store 2–3 star reviews',
    ],
    previewLabel: 'Signal channels',
    previewValue: '5 platforms',
    previewNote: 'Deduplicated by ID and stripped of marketing fluff before schema validation.',
  },
  {
    index: '02/04',
    label: 'Validation',
    title: 'Separate passing annoyances from painful habits.',
    summary:
      'Complaints are filtered through runtime schema guards, normalized to one strict format, and paired with clear evidence quotes.',
    color: '#c4f041',
    bullets: [
      'Strict TypeScript & runtime type checks',
      'No empty summaries or broken URL schemes',
      'Clear V1 illustrative vs. V2 live attribution',
      'Safe JSON-LD serialization for search',
    ],
    previewLabel: 'Schema gate',
    previewValue: '24/24 valid',
    previewNote: 'Preloader blocks mounting until every loaded item passes bounds and enum checks.',
  },
  {
    index: '03/04',
    label: 'Scoring',
    title: 'Rank opportunities by severity, money, and scope.',
    summary:
      'Builders compare problems objectively using consistent 1–10 severity scores, monetization tiers, and realistic build windows.',
    color: '#f3bd77',
    bullets: [
      'Severity 1–10 (Critical, Moderate, Minor)',
      'High B2B, Medium Micro-SaaS, or Free/Ad',
      'Weekend, 1–2 Weeks, or 1+ Month scope',
      'Dynamic cross-filtered facet counts',
    ],
    previewLabel: 'Critical briefs',
    previewValue: '8–10 score',
    previewNote: 'Direct revenue loss, compliance blockers, or broken production workflows rank highest.',
  },
  {
    index: '04/04',
    label: 'MVP Angle',
    title: 'Turn a validated complaint into a weekend spec.',
    summary:
      'Open any card to review the target audience, estimated willingness to pay, and a concrete 2–3 sentence starting build.',
    color: '#aac2aa',
    bullets: [
      'Defined buyer persona & budget signal',
      'Focused single-workflow MVP starting point',
      'Local-first bookmarking & upvote tracking',
      'Escape-to-close focus-trapped detail drawer',
    ],
    previewLabel: 'Ready to ship',
    previewValue: '1 focused MVP',
    previewNote: 'Save your shortlist locally in V1; sync across devices when V2 accounts arrive.',
  },
];

export function WorkflowStepper() {
  const [activeIndex, setActiveIndex] = useState(0);
  const current = STEPS[activeIndex];

  return (
    <section
      aria-labelledby="workflow-heading"
      className="border-b border-black/12 bg-white py-14 sm:py-20"
    >
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
          <div>
            <p className="font-hand text-2xl font-medium text-[#314731]">How it works</p>
            <h2
              id="workflow-heading"
              className="text-3xl font-semibold tracking-[-0.03em] text-black sm:text-[42px] sm:leading-none"
            >
              From raw complaint to MVP brief.
            </h2>
          </div>
          <span className="tabular-nums font-mono text-xs font-semibold text-black/70">
            {current.index}
          </span>
        </div>

        {/* Loopsii-style 50/50 split card with interactive 1/4 step list */}
        <div className="overflow-hidden rounded-[28px] border border-black/15 bg-[#f7f7f7] shadow-soft">
          <div className="grid grid-cols-1 lg:grid-cols-12">
            {/* Left step selector */}
            <div className="flex flex-col divide-y divide-black/12 bg-white lg:col-span-5">
              {STEPS.map((step, idx) => {
                const isActive = idx === activeIndex;
                return (
                  <button
                    key={step.index}
                    type="button"
                    onClick={() => setActiveIndex(idx)}
                    aria-pressed={isActive}
                    className={`flex w-full items-center justify-between gap-4 px-6 py-5 text-left transition-colors duration-200 ${
                      isActive ? 'bg-[#f0f0f0] text-black' : 'bg-white text-black/70 hover:bg-[#fafafa] hover:text-black'
                    }`}
                  >
                    <div className="flex items-center gap-3.5">
                      <span className="tabular-nums font-mono text-xs font-semibold text-black/65">
                        {step.index}
                      </span>
                      <span className="text-[15px] font-semibold tracking-[-0.01em]">
                        {step.label}
                      </span>
                    </div>
                    <span
                      aria-hidden="true"
                      className={`h-2.5 w-2.5 shrink-0 rounded-[2px] border border-black/30 transition-transform duration-200 ${
                        isActive ? 'scale-110' : 'scale-90 opacity-50'
                      }`}
                      style={{ backgroundColor: step.color }}
                    />
                  </button>
                );
              })}
            </div>

            {/* Right synced pastel preview pane */}
            <div
              className="flex flex-col justify-between p-7 transition-colors duration-500 sm:p-9 lg:col-span-7"
              style={{
                backgroundColor: current.color,
                transitionTimingFunction: 'cubic-bezier(0.22, 1, 0.36, 1)',
              }}
            >
              <div>
                <span className="tabular-nums font-mono text-[11px] font-semibold uppercase tracking-[0.06em] text-black/70">
                  Step {current.index} — {current.label}
                </span>
                <h3 className="mt-2.5 text-2xl font-semibold leading-tight tracking-[-0.025em] text-black sm:text-[30px]">
                  {current.title}
                </h3>
                <p className="mt-3 max-w-xl text-sm leading-relaxed text-black/80 sm:text-[15px]">
                  {current.summary}
                </p>

                <ul className="mt-5 grid grid-cols-1 gap-x-6 gap-y-2 border-t border-black/15 pt-4 text-sm text-black/85 sm:grid-cols-2">
                  {current.bullets.map((bullet) => (
                    <li key={bullet} className="flex items-center gap-2.5 py-1">
                      <span aria-hidden="true" className="h-2 w-2 shrink-0 bg-black" />
                      <span>{bullet}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-7 flex flex-wrap items-center justify-between gap-4 rounded-[16px] border border-black/15 bg-white/90 px-5 py-3.5">
                <div>
                  <div className="font-mono text-[10.5px] uppercase tracking-[0.05em] text-black/65">
                    {current.previewLabel}
                  </div>
                  <div className="tabular-nums text-lg font-semibold text-black">
                    {current.previewValue}
                  </div>
                </div>
                <p className="max-w-xs text-xs leading-relaxed text-black/75">
                  {current.previewNote}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
