import type { VercelRequest, VercelResponse } from '@vercel/node';
import { requireAdmin } from '../_auth';
import { getDbPool } from '../_db';
import {
  ALLOWED_EVIDENCE_STATUS,
  cleanOptionalDate,
  cleanOptionalString,
  cleanString,
  isSafeHttpUrl,
} from '../_validation';

async function syncProblemEvidenceStatus(problemId: number) {
  const pool = getDbPool();
  const { rows } = await pool.query<{ status: string }>(
    `SELECT
      CASE
        WHEN EXISTS (SELECT 1 FROM problem_sources WHERE problem_id = $1 AND verification_status = 'verified') THEN 'verified'
        WHEN EXISTS (SELECT 1 FROM problem_sources WHERE problem_id = $1 AND verification_status = 'unverified') THEN 'unverified'
        ELSE 'illustrative'
      END AS status`,
    [problemId]
  );
  if (rows[0]?.status) {
    await pool.query('UPDATE problems SET evidence_status = $1 WHERE id = $2', [
      rows[0].status,
      problemId,
    ]);
  }
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (!requireAdmin(req, res)) return;

  const pool = getDbPool();

  if (req.method === 'POST') {
    const body = typeof req.body === 'object' && req.body !== null ? req.body : {};
    const problemId = Number(body.problem_id);
    const platform = cleanString(body.platform, 80);
    const sourceUrl = cleanString(body.source_url, 1000);
    const sourceTitle = cleanOptionalString(body.source_title, 240);
    const originalQuote = cleanOptionalString(body.original_quote, 1600);
    const publishedAt = cleanOptionalDate(body.published_at);
    const verificationStatus =
      typeof body.verification_status === 'string' &&
      ALLOWED_EVIDENCE_STATUS.has(body.verification_status)
        ? body.verification_status
        : 'unverified';

    if (!Number.isInteger(problemId) || problemId <= 0) {
      return res.status(400).json({ error: 'Valid problem_id is required.' });
    }
    if (!platform || !sourceUrl || !isSafeHttpUrl(sourceUrl)) {
      return res.status(400).json({ error: 'platform and a valid https:// or http:// source_url are required.' });
    }

    const verifiedAt = verificationStatus === 'verified' ? new Date().toISOString() : null;

    try {
      const inserted = await pool.query(
        `INSERT INTO problem_sources (
          problem_id, platform, source_url, source_title,
          original_quote, published_at, verification_status, verified_at
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
        RETURNING *`,
        [problemId, platform, sourceUrl, sourceTitle, originalQuote, publishedAt, verificationStatus, verifiedAt]
      );
      await syncProblemEvidenceStatus(problemId);
      return res.status(201).json({
        source: { ...inserted.rows[0], id: Number(inserted.rows[0].id), problem_id: Number(inserted.rows[0].problem_id) },
      });
    } catch (error) {
      console.error('POST /api/admin/sources failed:', error instanceof Error ? error.message : 'unknown');
      return res.status(500).json({ error: 'Unable to add evidence source.' });
    }
  }

  if (req.method === 'PUT') {
    const body = typeof req.body === 'object' && req.body !== null ? req.body : {};
    const id = Number(body.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: 'Valid source id is required.' });
    }

    const platform = cleanString(body.platform, 80);
    const sourceUrl = cleanString(body.source_url, 1000);
    const sourceTitle = cleanOptionalString(body.source_title, 240);
    const originalQuote = cleanOptionalString(body.original_quote, 1600);
    const publishedAt = cleanOptionalDate(body.published_at);
    const verificationStatus =
      typeof body.verification_status === 'string' &&
      ALLOWED_EVIDENCE_STATUS.has(body.verification_status)
        ? body.verification_status
        : 'unverified';

    if (!platform || !sourceUrl || !isSafeHttpUrl(sourceUrl)) {
      return res.status(400).json({ error: 'Valid platform and https:// or http:// source_url are required.' });
    }

    const verifiedAt = verificationStatus === 'verified' ? new Date().toISOString() : null;

    try {
      const updated = await pool.query(
        `UPDATE problem_sources SET
          platform = $1, source_url = $2, source_title = $3,
          original_quote = $4, published_at = $5,
          verification_status = $6, verified_at = $7
        WHERE id = $8
        RETURNING *`,
        [platform, sourceUrl, sourceTitle, originalQuote, publishedAt, verificationStatus, verifiedAt, id]
      );
      if (updated.rowCount === 0) {
        return res.status(404).json({ error: 'Evidence source not found.' });
      }
      await syncProblemEvidenceStatus(Number(updated.rows[0].problem_id));
      return res.status(200).json({
        source: { ...updated.rows[0], id: Number(updated.rows[0].id), problem_id: Number(updated.rows[0].problem_id) },
      });
    } catch (error) {
      console.error('PUT /api/admin/sources failed:', error instanceof Error ? error.message : 'unknown');
      return res.status(500).json({ error: 'Unable to update evidence source.' });
    }
  }

  if (req.method === 'DELETE') {
    const rawId = Array.isArray(req.query.id) ? req.query.id[0] : req.query.id;
    const id = Number(rawId ?? req.body?.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: 'Valid source id is required.' });
    }

    try {
      const deleted = await pool.query<{ problem_id: string }>(
        'DELETE FROM problem_sources WHERE id = $1 RETURNING problem_id',
        [id]
      );
      if (deleted.rowCount === 0) {
        return res.status(404).json({ error: 'Evidence source not found.' });
      }
      await syncProblemEvidenceStatus(Number(deleted.rows[0].problem_id));
      return res.status(200).json({ ok: true, id });
    } catch (error) {
      console.error('DELETE /api/admin/sources failed:', error instanceof Error ? error.message : 'unknown');
      return res.status(500).json({ error: 'Unable to delete evidence source.' });
    }
  }

  res.setHeader('Allow', 'POST, PUT, DELETE');
  return res.status(405).json({ error: 'Method not allowed' });
}
