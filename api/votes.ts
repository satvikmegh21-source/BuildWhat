import crypto from 'node:crypto';
import type { VercelRequest, VercelResponse } from '@vercel/node';
import { getDbPool } from './_db';
import { PROBLEM_CODE_REGEX } from './_validation';

function computeVoterHash(req: VercelRequest, problemCode: string): string {
  const forwarded = req.headers['x-forwarded-for'];
  const ip = (Array.isArray(forwarded) ? forwarded[0] : forwarded?.split(',')[0]) ?? 'unknown';
  const ua = typeof req.headers['user-agent'] === 'string' ? req.headers['user-agent'] : 'unknown';
  const salt = process.env.VOTE_HASH_SALT ?? 'buildwhat-v1-public';
  return crypto
    .createHash('sha256')
    .update(`${salt}:${ip.trim()}:${ua}:${problemCode}`)
    .digest('hex');
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const body = typeof req.body === 'object' && req.body !== null ? req.body : {};
  const problemCode = typeof body.problemCode === 'string'
    ? body.problemCode.trim().toUpperCase()
    : typeof body.problemId === 'string'
      ? body.problemId.trim().toUpperCase()
      : '';

  if (!PROBLEM_CODE_REGEX.test(problemCode)) {
    return res.status(400).json({ error: 'Invalid problem code (expected BW-xxx).' });
  }

  const voterHash = computeVoterHash(req, problemCode);
  const pool = getDbPool();
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    const probRes = await client.query<{ id: string }>(
      'SELECT id FROM problems WHERE problem_code = $1',
      [problemCode]
    );
    if (probRes.rowCount === 0) {
      await client.query('ROLLBACK');
      return res.status(404).json({ error: 'Problem not found.' });
    }
    const problemId = probRes.rows[0].id;

    const existing = await client.query(
      'SELECT 1 FROM problem_votes WHERE problem_id = $1 AND voter_hash = $2',
      [problemId, voterHash]
    );

    let voted: boolean;
    if (existing.rowCount && existing.rowCount > 0) {
      await client.query(
        'DELETE FROM problem_votes WHERE problem_id = $1 AND voter_hash = $2',
        [problemId, voterHash]
      );
      voted = false;
    } else {
      await client.query(
        'INSERT INTO problem_votes (problem_id, voter_hash) VALUES ($1, $2)',
        [problemId, voterHash]
      );
      voted = true;
    }

    const updated = await client.query<{ upvote_count: number }>(
      `UPDATE problems
       SET upvote_count = (SELECT COUNT(*)::int FROM problem_votes WHERE problem_id = $1)
       WHERE id = $1
       RETURNING upvote_count`,
      [problemId]
    );

    await client.query('COMMIT');
    return res.status(200).json({
      ok: true,
      problemCode,
      voted,
      upvote_count: updated.rows[0].upvote_count,
    });
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('POST /api/votes failed:', error instanceof Error ? error.message : 'unknown');
    return res.status(500).json({ error: 'Unable to update vote right now.' });
  } finally {
    client.release();
  }
}
