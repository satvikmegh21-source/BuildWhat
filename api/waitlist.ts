import type { VercelRequest, VercelResponse } from '@vercel/node';
import { getDbPool } from './_db';

const EMAIL_PATTERN = /^[^\s@]{1,64}@[^\s@]{1,255}\.[^\s@]{2,63}$/;

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const body = typeof req.body === 'object' && req.body !== null ? req.body : {};
    const honeypot = typeof body.website === 'string' ? body.website.trim() : '';

    // Silently accept bot submissions hitting the hidden honeypot field
    if (honeypot.length > 0) {
      return res.status(200).json({ ok: true, alreadySubscribed: false });
    }

    const rawEmail = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
    if (!rawEmail || rawEmail.length > 254 || !EMAIL_PATTERN.test(rawEmail)) {
      return res.status(400).json({ error: 'Please provide a valid email address.' });
    }

    const pool = getDbPool();
    const result = await pool.query(
      `INSERT INTO waitlist_signups (email)
       VALUES ($1)
       ON CONFLICT (email) DO NOTHING
       RETURNING id`,
      [rawEmail]
    );

    return res.status(200).json({
      ok: true,
      alreadySubscribed: result.rowCount === 0,
    });
  } catch (error) {
    console.error('POST /api/waitlist failed:', error instanceof Error ? error.message : 'unknown');
    return res.status(500).json({ error: 'Unable to save signup right now.' });
  }
}
