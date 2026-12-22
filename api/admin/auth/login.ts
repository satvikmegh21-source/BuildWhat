import type { VercelRequest, VercelResponse } from '@vercel/node';
import {
  createSessionCookie,
  setNoStore,
  verifyAdminEmail,
  verifyAdminPassword,
} from '../../_auth';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  setNoStore(res);

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  if (!process.env.ADMIN_PASSWORD_HASH || !process.env.SESSION_SECRET) {
    return res.status(503).json({
      error: 'Admin auth is not configured on the server (missing ADMIN_PASSWORD_HASH or SESSION_SECRET).',
    });
  }

  const body = typeof req.body === 'object' && req.body !== null ? req.body : {};
  const email = typeof body.email === 'string' ? body.email : '';
  const password = typeof body.password === 'string' ? body.password : '';

  if (process.env.ADMIN_EMAIL && !verifyAdminEmail(email)) {
    return res.status(401).json({ error: 'Invalid credentials.' });
  }

  if (!password || !verifyAdminPassword(password)) {
    return res.status(401).json({ error: 'Invalid credentials.' });
  }

  res.setHeader('Set-Cookie', createSessionCookie());
  return res.status(200).json({ ok: true });
}
