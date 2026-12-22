import { useState } from 'react';
import { ArrowLeft, Check, ShieldCheck, Trash2 } from 'lucide-react';
import { storage } from '../lib/storage';

interface PolicyMethodologyPageProps {
  onBackToExplorer: () => void;
}

const SCORING_RUBRIC = [
  {
    level: 'Critical (8–10)',
    signal: 'Direct revenue loss, compliance blocker, broken production workflow, or repeated manual work across paid teams.',
    accent: '#fa8e66',
  },
  {
    level: 'Moderate (5–7)',
    signal: 'Recurring time sink or fragmented workflow that slows operators down weekly but has tolerable workarounds.',
    accent: '#f3bd77',
  },
  {
    level: 'Minor (1–4)',
    signal: 'Quality-of-life friction, narrow utility need, or convenience gap suitable for fast weekend validation.',
    accent: '#bce6fa',
  },
];

const CHANGELOG = [
  {
    version: '1.2',
    date: '2026-12-22',
    changes: 'Removed all synthetic evidence quotes, fake review metrics, and seeded upvote counts. Enforced strict Source unverified / Date unverified, Estimated Severity, Hypothesis WTP, and 0-vote defaults across V1.',
  },
  {
    version: '1.1',
    date: '2026-12-22',
    changes: 'Added data-gated preloader, runtime schema validation, hardened localStorage bounds, CSP/security headers, JSON-LD structured data, and Policy & Methodology documentation.',
  },
  {
    version: '1.0',
    date: '2026-12-21',
    changes: 'Initial V1 release with 24 curated problems across 8 niches, multi-select facet filtering, sorting, slide-over detail drawer, and localStorage persistence.',
  },
];

export function PolicyMethodologyPage({ onBackToExplorer }: PolicyMethodologyPageProps) {
  const [cleared, setCleared] = useState(false);

  const handleClearLocalData = () => {
    storage.clearAll();
    setCleared(true);
  };

  return (
    <div className="flex-1">
      {/* Header band */}
      <section className="graph-paper border-b border-black/15">
        <div className="mx-auto max-w-[1040px] px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
          <button
            type="button"
            onClick={onBackToExplorer}
            className="mb-6 inline-flex h-9 items-center gap-2 whitespace-nowrap rounded-full border border-black/20 bg-white px-4 text-xs font-medium text-black transition-colors hover:border-black"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Back to Explorer</span>
          </button>

          <p className="font-hand text-2xl font-medium text-[#314731]">
            Transparency &amp; governance
          </p>
          <h1 className="mt-1 text-3xl font-semibold leading-tight tracking-[-0.03em] text-black sm:text-5xl">
            Policy &amp; Methodology
          </h1>
          <p className="mt-4 max-w-2xl text-[15px] leading-relaxed text-black/75 sm:text-base">
            How BuildWhat curates, validates, scores, and maintains problem statements — plus
            exact disclosures on local browser storage, privacy rights, and corrections.
          </p>
          <p className="mt-4 font-mono text-xs text-black/70">
            Last updated: December 22, 2026 &nbsp;/&nbsp; Version 1.2
          </p>
        </div>
      </section>

      {/* Main editorial sections */}
      <div className="mx-auto max-w-[1040px] space-y-6 px-4 py-12 sm:px-6 lg:px-8">
        {/* 1. Sourcing & Curation */}
        <article
          id="sourcing"
          className="rounded-[20px] border border-black/12 bg-white p-6 shadow-soft sm:p-8"
        >
          <h2 className="text-xl font-semibold tracking-[-0.02em] text-black">
            1. Problem Sourcing &amp; Curation
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-black/75">
            BuildWhat surfaces recurring user pain points drawn from public developer, founder, and
            buyer discussions across five source categories: Reddit, X (Twitter), Hacker News, G2
            Reviews, and App Store Reviews. Each candidate entry is deduplicated by problem ID,
            stripped of promotional fluff, and normalized to a strict schema before it can render.
          </p>
          <ul className="mt-4 divide-y divide-black/10 text-sm text-black/80">
            <li className="flex items-start gap-3 py-2.5">
              <span aria-hidden="true" className="mt-1.5 h-2 w-2 shrink-0 bg-black" />
              <span>
                <strong>Version 1 (current):</strong> Powered by a curated, statically bundled seed
                dataset of 24 illustrative problem briefs. All synthetic quotes, fake review
                ratings, and seeded upvote counts have been removed—votes start at 0 (local only),
                sources display as unverified until linked to real public permalinks, and all WTP
                ranges are labeled as hypotheses.
              </span>
            </li>
            <li className="flex items-start gap-3 py-2.5">
              <span aria-hidden="true" className="mt-1.5 h-2 w-2 shrink-0 bg-[#c4f041] ring-1 ring-black" />
              <span>
                <strong>Version 2 (planned):</strong> Automated ingestion pipelines will store
                verified source permalinks, timestamped attribution, duplicate detection hashes,
                and moderated community submissions behind authenticated review queues.
              </span>
            </li>
          </ul>
        </article>

        {/* 2. Scoring & Classification Methodology */}
        <article
          id="scoring"
          className="rounded-[20px] border border-black/12 bg-white p-6 shadow-soft sm:p-8"
        >
          <h2 className="text-xl font-semibold tracking-[-0.02em] text-black">
            2. Scoring &amp; Classification Methodology
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-black/75">
            Every entry is tagged across four standardized dimensions so builders can compare
            opportunities objectively:
          </p>

          <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
            {SCORING_RUBRIC.map((tier) => (
              <div
                key={tier.level}
                className="rounded-[14px] border border-black/12 p-4"
                style={{ backgroundColor: `${tier.accent}2e` }}
              >
                <div className="flex items-center gap-2 text-sm font-semibold text-black">
                  <span
                    aria-hidden="true"
                    className="h-2.5 w-2.5 shrink-0 rounded-[2px] border border-black/30"
                    style={{ backgroundColor: tier.accent }}
                  />
                  <span>{tier.level}</span>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-black/80">{tier.signal}</p>
              </div>
            ))}
          </div>

          <dl className="mt-6 grid grid-cols-1 gap-5 border-t border-black/12 pt-5 text-sm sm:grid-cols-2">
            <div>
              <dt className="font-semibold text-black">Monetization Tiers</dt>
              <dd className="mt-1.5 leading-relaxed text-black/75">
                <strong>High (B2B/SaaS):</strong> Clear budget owner or measurable cost/revenue
                impact ($49–$500+/mo). <strong>Medium (Micro-SaaS):</strong> Solo/SMB willingness
                to pay ($9–$49/mo). <strong>Low (Free/Ad-supported):</strong> Lightweight utility
                suited to freemium or one-time pricing.
              </dd>
            </div>
            <div>
              <dt className="font-semibold text-black">Build Difficulty</dt>
              <dd className="mt-1.5 leading-relaxed text-black/75">
                <strong>Weekend Project:</strong> Focused single-workflow MVP in 2–3 days.{' '}
                <strong>1–2 Weeks:</strong> Integrations, auth, or scoring pipeline.{' '}
                <strong>1+ Month:</strong> Compliance-sensitive, multi-tenant, or heavy data
                ingestion scope.
              </dd>
            </div>
          </dl>
        </article>

        {/* 3. Accuracy, Corrections & Takedowns */}
        <article
          id="corrections"
          className="rounded-[20px] border border-black/12 bg-white p-6 shadow-soft sm:p-8"
        >
          <h2 className="text-xl font-semibold tracking-[-0.02em] text-black">
            3. Accuracy, Corrections &amp; Takedowns
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-black/75">
            We aim to keep problem summaries factual, fair, and clearly attributed. If you believe
            an entry misrepresents a product, includes outdated pricing or workflow claims, or
            requires attribution updates or removal, please open a correction request with the
            problem ID (for example, <code className="rounded bg-[#f0f0f0] px-1.5 py-0.5 font-mono text-xs text-black">prob-01</code>),
            the specific statement in question, and supporting context.
          </p>
          <p className="mt-3 text-sm leading-relaxed text-black/75">
            Verified attribution edits and takedown requests are prioritized during each dataset
            review cycle and reflected in the changelog below. In V2, an authenticated moderation
            endpoint will replace manual repository updates.
          </p>
        </article>

        {/* 4. Privacy, Storage & Cookies */}
        <article
          id="privacy"
          className="rounded-[20px] border border-black/12 bg-white p-6 shadow-soft sm:p-8"
        >
          <div className="flex flex-wrap items-start justify-between gap-4">
            <h2 className="text-xl font-semibold tracking-[-0.02em] text-black">
              4. Privacy, Local Storage &amp; Cookies
            </h2>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#c4f041] px-3 py-1 font-mono text-[11px] font-semibold text-black">
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              No tracking cookies in V1
            </span>
          </div>

          <p className="mt-3 text-sm leading-relaxed text-black/75">
            Version 1 runs entirely inside your browser with no user accounts, no advertising
            trackers, and no third-party analytics cookies. Only the following bounded keys are
            stored in your browser’s <code className="rounded bg-[#f0f0f0] px-1.5 py-0.5 font-mono text-xs text-black">localStorage</code>:
          </p>

          <div className="mt-4 overflow-x-auto rounded-[12px] border border-black/12">
            <table className="w-full min-w-[480px] border-collapse text-left text-xs">
              <thead className="border-b border-black/12 bg-[#f7f7f7] font-mono uppercase tracking-[0.04em] text-black/70">
                <tr>
                  <th className="px-4 py-2.5 font-semibold">Key</th>
                  <th className="px-4 py-2.5 font-semibold">Purpose</th>
                  <th className="px-4 py-2.5 font-semibold">Bounds &amp; Control</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black/10 text-black/80">
                <tr>
                  <td className="px-4 py-2.5 font-mono">buildwhat:v1:saved_ids</td>
                  <td className="px-4 py-2.5">Bookmarked problem IDs</td>
                  <td className="px-4 py-2.5">Max 500 validated IDs</td>
                </tr>
                <tr>
                  <td className="px-4 py-2.5 font-mono">buildwhat:v1:upvoted_ids</td>
                  <td className="px-4 py-2.5">Local upvote toggle state</td>
                  <td className="px-4 py-2.5">Max 500 validated IDs</td>
                </tr>
                <tr>
                  <td className="px-4 py-2.5 font-mono">buildwhat:v1:waitlist_emails</td>
                  <td className="px-4 py-2.5">V2 digest form demo entry</td>
                  <td className="px-4 py-2.5">Max 25 validated emails (never sent externally in V1)</td>
                </tr>
              </tbody>
            </table>
          </div>

          <p className="mt-4 text-sm leading-relaxed text-black/75">
            In alignment with GDPR and CCPA data-minimization principles, you retain full control
            to inspect or erase your local data at any time.
          </p>

          <div className="mt-4 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleClearLocalData}
              className="inline-flex h-9 items-center gap-2 whitespace-nowrap rounded-full border border-black/20 bg-white px-4 text-xs font-medium text-black transition-colors hover:border-black hover:bg-[#f0f0f0]"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Clear my local data</span>
            </button>
            {cleared && (
              <span role="status" className="inline-flex items-center gap-1.5 text-xs font-medium text-[#314731]">
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Cleared saved bookmarks, upvotes, and waitlist entries from this browser.</span>
              </span>
            )}
          </div>
        </article>

        {/* 5. Limitations & Disclaimer */}
        <article
          id="disclaimer"
          className="rounded-[20px] border border-black/12 bg-[#c4f041]/35 p-6 sm:p-8"
        >
          <h2 className="text-xl font-semibold tracking-[-0.02em] text-black">
            5. Limitations &amp; Non-Advice Disclaimer
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-black/85">
            Problem statements, severity scores, willingness-to-pay ranges, and suggested MVP angles
            are directional research leads only. They do not constitute guarantees of market demand,
            revenue outcomes, legal advice, financial advice, or investment recommendations. Always
            conduct direct customer interviews and independent validation before committing capital
            or engineering time.
          </p>
        </article>

        {/* 6. Version History */}
        <article
          id="changelog"
          className="rounded-[20px] border border-black/12 bg-white p-6 shadow-soft sm:p-8"
        >
          <h2 className="text-xl font-semibold tracking-[-0.02em] text-black">
            6. Effective Date &amp; Version History
          </h2>
          <div className="mt-4 overflow-x-auto rounded-[12px] border border-black/12">
            <table className="w-full min-w-[480px] border-collapse text-left text-xs">
              <thead className="border-b border-black/12 bg-[#f7f7f7] font-mono uppercase tracking-[0.04em] text-black/70">
                <tr>
                  <th className="px-4 py-2.5 font-semibold">Version</th>
                  <th className="px-4 py-2.5 font-semibold">Date</th>
                  <th className="px-4 py-2.5 font-semibold">Summary</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black/10 text-black/80">
                {CHANGELOG.map((row) => (
                  <tr key={row.version}>
                    <td className="px-4 py-2.5 font-mono font-semibold text-black">{row.version}</td>
                    <td className="px-4 py-2.5 font-mono">{row.date}</td>
                    <td className="px-4 py-2.5 leading-relaxed">{row.changes}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </article>
      </div>
    </div>
  );
}
