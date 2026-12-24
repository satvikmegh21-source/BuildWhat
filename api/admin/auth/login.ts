import type { VercelRequest, VercelResponse } from '@vercel/node';
import {
  createSessionCookie,
  setNoStore,
  verifyAdminPassword,
} from '../../_auth';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  setNoStore(res);

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  if (
    !process.env.ADMIN_PASSWORD_HASH?.trim() ||
    !process.env.SESSION_SECRET ||
    process.env.SESSION_SECRET.length < 16
  ) {
    return res.status(503).json({
      error: 'Admin auth is not configured on the server (missing ADMIN_PASSWORD_HASH or SESSION_SECRET).',
    });
  }

  let parsedBody: unknown = req.body;
  if (typeof req.body === 'string') {
    try {
      parsedBody = JSON.parse(req.body);
    } catch {
      return res.status(400).json({ error: 'Invalid JSON request body.' });
    }
  }

  const body =
    typeof parsedBody === 'object' && parsedBody !== null
      ? (parsedBody as Record<string, unknown>)
      : {};
  const password = typeof body.password === 'string' ? body.password : '';

  if (!password || !verifyAdminPassword(password)) {
    return res.status(401).json({ error: 'Invalid password.' });
  }

  res.setHeader('Set-Cookie', createSessionCookie());
  return res.status(200).json({ ok: true });
}
