import crypto from 'node:crypto';
import type { VercelRequest, VercelResponse } from '@vercel/node';

const COOKIE_NAME = 'bw_admin_session';
const SESSION_TTL_SECONDS = 60 * 60 * 8; // 8 hours

function getSessionSecret(): string | null {
  const secret = process.env.SESSION_SECRET;
  if (!secret || secret.length < 16) return null;
  return secret;
}

function parseCookies(header: string | undefined): Record<string, string> {
  const map: Record<string, string> = {};
  if (!header) return map;
  for (const part of header.split(';')) {
    const idx = part.indexOf('=');
    if (idx <= 0) continue;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    try {
      map[key] = decodeURIComponent(val);
    } catch {
      map[key] = val;
    }
  }
  return map;
}

function sign(payload: string, secret: string): string {
  return crypto.createHmac('sha256', secret).update(payload).digest('base64url');
}

function timingSafeEqualString(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export function verifyAdminEmail(candidate: string): boolean {
  const expected = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  if (!expected) return true; // Optional unless ADMIN_EMAIL is configured
  if (typeof candidate !== 'string' || !candidate.trim()) return false;
  return timingSafeEqualString(candidate.trim().toLowerCase(), expected);
}

/**
 * Verifies password against ADMIN_PASSWORD_HASH formatted as:
 *   scrypt:<hex-salt>:<hex-derived-key>
 * Uses crypto.scryptSync and constant-time crypto.timingSafeEqual.
 */
export function verifyAdminPassword(candidate: string): boolean {
  const stored = process.env.ADMIN_PASSWORD_HASH?.trim();
  if (!stored || !candidate) return false;

  const parts = stored.split(':');
  if (parts.length !== 3 || parts[0] !== 'scrypt') return false;

  const [, saltHex, hashHex] = parts;
  if (!saltHex || !hashHex) return false;
  if (
    saltHex.length % 2 !== 0 ||
    hashHex.length % 2 !== 0 ||
    !/^[0-9a-f]+$/i.test(saltHex) ||
    !/^[0-9a-f]+$/i.test(hashHex)
  ) {
    return false;
  }

  try {
    const salt = Buffer.from(saltHex, 'hex');
    const expectedHash = Buffer.from(hashHex, 'hex');
    if (salt.length === 0 || expectedHash.length === 0) return false;

    const derived = crypto.scryptSync(candidate, salt, expectedHash.length);
    if (derived.length !== expectedHash.length) return false;
    return crypto.timingSafeEqual(derived, expectedHash);
  } catch {
    return false;
  }
}

export function setNoStore(res: VercelResponse): void {
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, private');
  res.setHeader('Pragma', 'no-cache');
}

export function createSessionCookie(): string {
  const secret = getSessionSecret();
  if (!secret) {
    throw new Error('SESSION_SECRET (min 16 chars) is not configured.');
  }
  const exp = Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS;
  const nonce = crypto.randomBytes(16).toString('base64url');
  const payload = Buffer.from(JSON.stringify({ sub: 'admin', exp, nonce })).toString('base64url');
  const sig = sign(payload, secret);
  const token = `${payload}.${sig}`;
  const isProd = process.env.NODE_ENV === 'production' || process.env.VERCEL === '1';
  const secureFlag = isProd ? '; Secure' : '';
  return `${COOKIE_NAME}=${encodeURIComponent(token)}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${SESSION_TTL_SECONDS}${secureFlag}`;
}

export function clearSessionCookie(): string {
  const isProd = process.env.NODE_ENV === 'production' || process.env.VERCEL === '1';
  const secureFlag = isProd ? '; Secure' : '';
  return `${COOKIE_NAME}=; Path=/; HttpOnly; SameSite=Strict; Max-Age=0${secureFlag}`;
}

export function isAdminAuthenticated(req: VercelRequest): boolean {
  const secret = getSessionSecret();
  if (!secret) return false;

  const cookies = parseCookies(req.headers.cookie);
  const raw = cookies[COOKIE_NAME];
  if (!raw) return false;

  const dotIdx = raw.indexOf('.');
  if (dotIdx <= 0) return false;

  const payload = raw.slice(0, dotIdx);
  const sig = raw.slice(dotIdx + 1);
  const expectedSig = sign(payload, secret);
  if (!timingSafeEqualString(sig, expectedSig)) return false;

  try {
    const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as {
      sub?: string;
      exp?: number;
    };
    if (parsed.sub !== 'admin') return false;
    if (typeof parsed.exp !== 'number' || parsed.exp < Math.floor(Date.now() / 1000)) return false;
    return true;
  } catch {
    return false;
  }
}

export function requireAdmin(req: VercelRequest, res: VercelResponse): boolean {
  setNoStore(res);
  if (!isAdminAuthenticated(req)) {
    res.status(401).json({ error: 'Unauthorized: admin authentication required.' });
    return false;
  }
  return true;
}
