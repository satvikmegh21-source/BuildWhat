import fs from 'node:fs';
import path from 'node:path';

const distIndexPath = path.resolve('dist/index.html');
const problemsPath = path.resolve('src/data/problems.ts');

function escapeHtml(text) {
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function extractSeedProblems(source) {
  const entries = [];
  const blockRegex = /\{\s*id:\s*'([^']+)'[\s\S]*?title:\s*'([^']+)'[\s\S]*?summary:\s*\n?\s*'([^']+)'[\s\S]*?niche:\s*'([^']+)'[\s\S]*?source:\s*'([^']+)'[\s\S]*?difficulty:\s*'([^']+)'[\s\S]*?monetization:\s*'([^']+)'[\s\S]*?severity:\s*(\d+)/g;
  let match;
  while ((match = blockRegex.exec(source)) !== null) {
    entries.push({
      id: match[1],
      title: match[2],
      summary: match[3],
      niche: match[4],
      source: match[5],
      difficulty: match[6],
      monetization: match[7],
      severity: Number(match[8]),
    });
  }
  return entries;
}

if (!fs.existsSync(distIndexPath)) {
  throw new Error('dist/index.html not found — run vite build first.');
}

const problemsSource = fs.readFileSync(problemsPath, 'utf8');
const problems = extractSeedProblems(problemsSource);

if (problems.length === 0) {
  throw new Error('Could not extract problem entries for pre-rendering.');
}

const itemsHtml = problems
  .map(
    (p) =>
      `        <li><strong>${escapeHtml(p.title)}</strong> (${escapeHtml(p.niche)} / ${escapeHtml(p.source)} / Severity ${p.severity}/10 / ${escapeHtml(p.difficulty)} / ${escapeHtml(p.monetization)}) — ${escapeHtml(p.summary)}</li>`
  )
  .join('\n');

const staticSnapshot = `<div id="root">
      <main style="max-width:960px;margin:0 auto;padding:32px 16px;font-family:system-ui,-apple-system,sans-serif;line-height:1.5;color:#000">
        <header>
          <p><strong>BuildWhat</strong> — Curated Problem Discovery for Builders</p>
          <h1>Execution is cheap. Finding a real problem isn’t.</h1>
          <p>BuildWhat gathers concrete problem briefs across 8 niches so founders and indie hackers can filter by niche, severity, monetization potential, and build scope before writing code.</p>
          <nav aria-label="Primary"><a href="/">Explorer</a> | <a href="/policy-methodology">Policy &amp; Methodology</a></nav>
        </header>
        <section id="how-we-score">
          <h2>How we score</h2>
          <ul>
            <li><strong>Severity (1–10):</strong> Critical (8–10) signals direct revenue loss or blockers; Moderate (5–7) is weekly friction; Minor (1–4) is convenience polish.</li>
            <li><strong>Build Difficulty:</strong> Weekend Project (2–3 days), 1–2 Weeks (integrations/auth), or 1+ Month (multi-tenant or compliance scope).</li>
            <li><strong>Monetization Potential:</strong> High B2B/SaaS ($49–$500+/mo), Medium Micro-SaaS ($9–$49/mo), or Low (free/freemium). V1 scores are editorial estimates.</li>
          </ul>
        </section>
        <section id="explorer">
          <h2>Curated Problem Briefs (${problems.length})</h2>
          <p>Note: Version 1 briefs are illustrative seed entries pending live source links.</p>
          <ul>
${itemsHtml}
          </ul>
        </section>
      </main>
    </div>`;

const html = fs.readFileSync(distIndexPath, 'utf8');
if (!html.includes('<div id="root"></div>')) {
  throw new Error('Could not find empty <div id="root"></div> mount point in dist/index.html');
}

const updated = html.replace('<div id="root"></div>', staticSnapshot);
fs.writeFileSync(distIndexPath, updated, 'utf8');
console.log(`Pre-rendered ${problems.length} problem briefs into dist/index.html`);
