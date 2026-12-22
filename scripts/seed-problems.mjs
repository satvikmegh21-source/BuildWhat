/**
 * Standalone, idempotent seed/migration script for BuildWhat's 24 V1 briefs.
 * Never executed automatically on page load.
 *
 * Usage:
 *   DATABASE_URL="postgres://..." node scripts/seed-problems.mjs --dry-run
 *   DATABASE_URL="postgres://..." node scripts/seed-problems.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import pg from 'pg';

const dryRun = process.argv.includes('--dry-run');
const connectionString = process.env.DATABASE_URL;

if (!dryRun && !connectionString) {
  console.error('Error: DATABASE_URL is required (or pass --dry-run).');
  process.exit(1);
}

const problemsFile = path.resolve('src/data/problems.ts');
const source = fs.readFileSync(problemsFile, 'utf8');

function extractField(block, name) {
  const regex = new RegExp(`${name}:\\s*(?:\\n\\s*)?'((?:\\\\'|[^'])*)'`);
  const match = regex.exec(block);
  return match ? match[1].replace(/\\'/g, "'") : null;
}

function extractNumber(block, name) {
  const regex = new RegExp(`${name}:\\s*(\\d+)`);
  const match = regex.exec(block);
  return match ? Number(match[1]) : 0;
}

const blocks = source.split(/\{\s*\n\s*id:\s*'prob-/).slice(1);
const briefs = blocks.map((raw, idx) => {
  const code = `BW-${String(idx + 1).padStart(3, '0')}`;
  return {
    problem_code: code,
    title: extractField(raw, 'title'),
    description: extractField(raw, 'summary'),
    problem_breakdown: extractField(raw, 'fullDescription'),
    why_it_matters: extractField(raw, 'whyItMatters'),
    niche: extractField(raw, 'niche'),
    platform: extractField(raw, 'source'),
    build_scope: extractField(raw, 'difficulty'),
    monetization_estimate: extractField(raw, 'monetization'),
    severity_score: extractNumber(raw, 'severity'),
    target_audience: extractField(raw, 'targetAudience'),
    willingness_to_pay: extractField(raw, 'willingnessToPay'),
    suggested_mvp_angle: extractField(raw, 'mvpIdea'),
    evidence_status: 'illustrative',
    upvote_count: 0,
  };
});

if (briefs.length === 0) {
  console.error('No briefs parsed from src/data/problems.ts');
  process.exit(1);
}

if (dryRun) {
  console.log(`[dry-run] Parsed ${briefs.length} briefs (${briefs[0].problem_code}..${briefs[briefs.length - 1].problem_code})`);
  for (const b of briefs) {
    console.log(`  ${b.problem_code} | sev=${b.severity_score} | ${b.niche} | ${b.evidence_status} | ${b.title}`);
  }
  process.exit(0);
}

const pool = new pg.Pool({
  connectionString,
  ssl: { rejectUnauthorized: true },
});

try {
  let inserted = 0;
  let skipped = 0;
  for (const b of briefs) {
    const res = await pool.query(
      `INSERT INTO problems (
        problem_code, title, description, niche, platform,
        severity_score, build_scope, monetization_estimate,
        problem_breakdown, why_it_matters, target_audience,
        willingness_to_pay, wtp_basis, suggested_mvp_angle,
        evidence_status, upvote_count
      ) VALUES (
        $1, $2, $3, $4, $5,
        $6, $7, $8,
        $9, $10, $11,
        $12, 'hypothesis', $13,
        $14, 0
      )
      ON CONFLICT (problem_code) DO NOTHING
      RETURNING id`,
      [
        b.problem_code,
        b.title,
        b.description,
        b.niche,
        b.platform,
        b.severity_score,
        b.build_scope,
        b.monetization_estimate,
        b.problem_breakdown,
        b.why_it_matters,
        b.target_audience,
        b.willingness_to_pay,
        b.suggested_mvp_angle,
        b.evidence_status,
      ]
    );
    if (res.rowCount && res.rowCount > 0) inserted += 1;
    else skipped += 1;
  }
  console.log(`Seed complete: ${inserted} inserted, ${skipped} skipped (already present).`);
} finally {
  await pool.end();
}
