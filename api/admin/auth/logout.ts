import type { VercelRequest, VercelResponse } from '@vercel/node';
import { clearSessionCookie, setNoStore } from '../../_auth';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  setNoStore(res);

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  res.setHeader('Set-Cookie', clearSessionCookie());
  return res.status(200).json({ ok: true });
}
