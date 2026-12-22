import type { VercelRequest, VercelResponse } from '@vercel/node';
import { requireAdmin } from '../_auth';
import { getDbPool } from '../_db';
import {
  ALLOWED_EVIDENCE_STATUS,
  ALLOWED_WTP_BASIS,
  cleanOptionalString,
  cleanString,
  isSafeHttpUrl,
} from '../_validation';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (!requireAdmin(req, res)) return;

  const pool = getDbPool();

  if (req.method === 'GET') {
    try {
      const { rows: problems } = await pool.query(
        `SELECT
          p.id, p.problem_code, p.title, p.description, p.niche, p.platform,
          p.severity_score, p.build_scope, p.monetization_estimate,
          p.problem_breakdown, p.why_it_matters, p.target_audience,
          p.willingness_to_pay, p.wtp_basis, p.wtp_citation_url,
          p.suggested_mvp_angle, p.evidence_status, p.upvote_count,
          p.created_at, p.updated_at,
          COUNT(s.id)::int AS source_count
        FROM problems p
        LEFT JOIN problem_sources s ON s.problem_id = p.id
        GROUP BY p.id
        ORDER BY p.problem_code ASC`
      );

      const { rows: sources } = await pool.query(
        `SELECT
          id, problem_id, platform, source_url, source_title,
          original_quote, published_at, verification_status, verified_at, created_at
        FROM problem_sources
        ORDER BY id ASC`
      );

      const map = new Map<string, typeof sources>();
      for (const s of sources) {
        const key = String(s.problem_id);
        const list = map.get(key) ?? [];
        list.push(s);
        map.set(key, list);
      }

      return res.status(200).json({
        problems: problems.map((p) => ({
          ...p,
          id: Number(p.id),
          sources: (map.get(String(p.id)) ?? []).map((s) => ({ ...s, id: Number(s.id), problem_id: Number(s.problem_id) })),
        })),
      });
    } catch (error) {
      console.error('GET /api/admin/problems failed:', error instanceof Error ? error.message : 'unknown');
      return res.status(500).json({ error: 'Database read failed.' });
    }
  }

  if (req.method === 'POST') {
    const body = typeof req.body === 'object' && req.body !== null ? req.body : {};
    const title = cleanString(body.title, 200);
    const description = cleanString(body.description, 600);
    const niche = cleanString(body.niche, 80);
    const platform = cleanString(body.platform, 80);
    const buildScope = cleanString(body.build_scope, 60);
    const monetization = cleanString(body.monetization_estimate, 80);
    const breakdown = cleanString(body.problem_breakdown, 2500);
    const whyItMatters = cleanString(body.why_it_matters, 1200);
    const targetAudience = cleanString(body.target_audience, 600);
    const wtp = cleanString(body.willingness_to_pay, 400);
    const mvp = cleanString(body.suggested_mvp_angle, 1500);
    const severity = Number(body.severity_score);
    const evidenceStatus = typeof body.evidence_status === 'string' && ALLOWED_EVIDENCE_STATUS.has(body.evidence_status)
      ? body.evidence_status
      : 'illustrative';
    const wtpBasis = typeof body.wtp_basis === 'string' && ALLOWED_WTP_BASIS.has(body.wtp_basis)
      ? body.wtp_basis
      : 'hypothesis';
    const wtpCitation = cleanOptionalString(body.wtp_citation_url, 500);

    if (!title || !description || !niche || !platform || !buildScope || !monetization || !breakdown || !whyItMatters || !targetAudience || !wtp || !mvp) {
      return res.status(400).json({ error: 'All required problem fields must be non-empty strings within limits.' });
    }
    if (!Number.isInteger(severity) || severity < 1 || severity > 10) {
      return res.status(400).json({ error: 'severity_score must be an integer between 1 and 10.' });
    }
    if (wtpCitation && !isSafeHttpUrl(wtpCitation)) {
      return res.status(400).json({ error: 'wtp_citation_url must use https:// or http://.' });
    }

    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      // Advisory lock guarantees atomic, collision-free BW-xxx generation
      await client.query('SELECT pg_advisory_xact_lock(9021042)');
      const maxRes = await client.query<{ max_num: number }>(
        `SELECT COALESCE(MAX(SUBSTRING(problem_code FROM '^BW-([0-9]+)$')::int), 0) AS max_num FROM problems`
      );
      const nextNum = Number(maxRes.rows[0].max_num) + 1;
      const nextCode = `BW-${String(nextNum).padStart(3, '0')}`;

      const inserted = await client.query(
        `INSERT INTO problems (
          problem_code, title, description, niche, platform,
          severity_score, build_scope, monetization_estimate,
          problem_breakdown, why_it_matters, target_audience,
          willingness_to_pay, wtp_basis, wtp_citation_url,
          suggested_mvp_angle, evidence_status, upvote_count
        ) VALUES (
          $1, $2, $3, $4, $5,
          $6, $7, $8,
          $9, $10, $11,
          $12, $13, $14,
          $15, $16, 0
        ) RETURNING *`,
        [
          nextCode, title, description, niche, platform,
          severity, buildScope, monetization,
          breakdown, whyItMatters, targetAudience,
          wtp, wtpCitation ? wtpBasis : 'hypothesis', wtpCitation,
          mvp, evidenceStatus,
        ]
      );

      await client.query('COMMIT');
      return res.status(201).json({ problem: { ...inserted.rows[0], id: Number(inserted.rows[0].id), source_count: 0, sources: [] } });
    } catch (error) {
      await client.query('ROLLBACK');
      console.error('POST /api/admin/problems failed:', error instanceof Error ? error.message : 'unknown');
      return res.status(500).json({ error: 'Unable to create problem brief.' });
    } finally {
      client.release();
    }
  }

  if (req.method === 'PUT') {
    const body = typeof req.body === 'object' && req.body !== null ? req.body : {};
    const id = Number(body.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: 'Valid problem id is required.' });
    }

    const title = cleanString(body.title, 200);
    const description = cleanString(body.description, 600);
    const niche = cleanString(body.niche, 80);
    const platform = cleanString(body.platform, 80);
    const buildScope = cleanString(body.build_scope, 60);
    const monetization = cleanString(body.monetization_estimate, 80);
    const breakdown = cleanString(body.problem_breakdown, 2500);
    const whyItMatters = cleanString(body.why_it_matters, 1200);
    const targetAudience = cleanString(body.target_audience, 600);
    const wtp = cleanString(body.willingness_to_pay, 400);
    const mvp = cleanString(body.suggested_mvp_angle, 1500);
    const severity = Number(body.severity_score);
    const evidenceStatus = typeof body.evidence_status === 'string' && ALLOWED_EVIDENCE_STATUS.has(body.evidence_status)
      ? body.evidence_status
      : 'illustrative';
    const wtpBasis = typeof body.wtp_basis === 'string' && ALLOWED_WTP_BASIS.has(body.wtp_basis)
      ? body.wtp_basis
      : 'hypothesis';
    const wtpCitation = cleanOptionalString(body.wtp_citation_url, 500);

    if (!title || !description || !niche || !platform || !buildScope || !monetization || !breakdown || !whyItMatters || !targetAudience || !wtp || !mvp) {
      return res.status(400).json({ error: 'All required fields must be valid non-empty strings.' });
    }
    if (!Number.isInteger(severity) || severity < 1 || severity > 10) {
      return res.status(400).json({ error: 'severity_score must be an integer between 1 and 10.' });
    }
    if (wtpCitation && !isSafeHttpUrl(wtpCitation)) {
      return res.status(400).json({ error: 'wtp_citation_url must use https:// or http://.' });
    }

    try {
      const updated = await pool.query(
        `UPDATE problems SET
          title = $1, description = $2, niche = $3, platform = $4,
          severity_score = $5, build_scope = $6, monetization_estimate = $7,
          problem_breakdown = $8, why_it_matters = $9, target_audience = $10,
          willingness_to_pay = $11, wtp_basis = $12, wtp_citation_url = $13,
          suggested_mvp_angle = $14, evidence_status = $15
        WHERE id = $16
        RETURNING *`,
        [
          title, description, niche, platform,
          severity, buildScope, monetization,
          breakdown, whyItMatters, targetAudience,
          wtp, wtpCitation ? wtpBasis : 'hypothesis', wtpCitation,
          mvp, evidenceStatus, id,
        ]
      );
      if (updated.rowCount === 0) {
        return res.status(404).json({ error: 'Problem not found.' });
      }
      return res.status(200).json({ problem: { ...updated.rows[0], id: Number(updated.rows[0].id) } });
    } catch (error) {
      console.error('PUT /api/admin/problems failed:', error instanceof Error ? error.message : 'unknown');
      return res.status(500).json({ error: 'Unable to update problem brief.' });
    }
  }

  if (req.method === 'DELETE') {
    const rawId = Array.isArray(req.query.id) ? req.query.id[0] : req.query.id;
    const id = Number(rawId ?? (req.body?.id));
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: 'Valid problem id is required.' });
    }

    try {
      const deleted = await pool.query('DELETE FROM problems WHERE id = $1 RETURNING id', [id]);
      if (deleted.rowCount === 0) {
        return res.status(404).json({ error: 'Problem not found.' });
      }
      return res.status(200).json({ ok: true, id });
    } catch (error) {
      console.error('DELETE /api/admin/problems failed:', error instanceof Error ? error.message : 'unknown');
      return res.status(500).json({ error: 'Unable to delete problem brief.' });
    }
  }

  res.setHeader('Allow', 'GET, POST, PUT, DELETE');
  return res.status(405).json({ error: 'Method not allowed' });
}
