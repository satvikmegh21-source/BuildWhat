import type { VercelRequest, VercelResponse } from '@vercel/node';
import { getDbPool } from '../_db';
import { PROBLEM_CODE_REGEX } from '../_validation';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const rawCode = Array.isArray(req.query.code) ? req.query.code[0] : req.query.code;
  const code = typeof rawCode === 'string' ? rawCode.trim().toUpperCase() : '';

  if (!PROBLEM_CODE_REGEX.test(code)) {
    return res.status(400).json({ error: 'Invalid problem code format (expected BW-xxx).' });
  }

  try {
    const pool = getDbPool();
    const { rows } = await pool.query(
      `SELECT
        id, problem_code, title, description, niche, platform,
        severity_score, build_scope, monetization_estimate,
        problem_breakdown, why_it_matters, target_audience,
        willingness_to_pay, wtp_basis, wtp_citation_url,
        suggested_mvp_angle, evidence_status, upvote_count,
        created_at, updated_at
      FROM problems
      WHERE problem_code = $1`,
      [code]
    );

    if (rows.length === 0) {
      return res.status(404).json({ error: 'Problem not found.' });
    }

    const row = rows[0];
    const { rows: sourceRows } = await pool.query(
      `SELECT
        id, platform, source_url, source_title, original_quote,
        published_at, verification_status, verified_at, created_at
      FROM problem_sources
      WHERE problem_id = $1
      ORDER BY published_at DESC NULLS LAST, id ASC`,
      [row.id]
    );

    const sources = sourceRows.map((s) => ({
      id: Number(s.id),
      platform: s.platform,
      source_url: s.source_url,
      source_title: s.source_title ?? undefined,
      original_quote: s.original_quote ?? undefined,
      published_at: s.published_at ? new Date(s.published_at).toISOString() : undefined,
      verification_status: s.verification_status,
      verified_at: s.verified_at ? new Date(s.verified_at).toISOString() : undefined,
    }));

    res.setHeader('Cache-Control', 's-maxage=30, stale-while-revalidate=120');
    return res.status(200).json({
      problem: {
        ...row,
        id: Number(row.id),
        source_count: sources.length,
        sources,
      },
    });
  } catch (error) {
    console.error('GET /api/problems/[code] failed:', error instanceof Error ? error.message : 'unknown');
    return res.status(500).json({ error: 'Unable to load problem brief.' });
  }
}
