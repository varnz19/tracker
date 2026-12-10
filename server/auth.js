import crypto from 'node:crypto';
import { db } from './db.js';

const AUTH_SECRET = process.env.AUTH_SECRET || 'pixel-cafe-local-dev-secret-change-in-render';
const TOKEN_TTL_MS = 1000 * 60 * 60 * 24 * 14; // 14 days

export function getAllowedEmails() {
  const raw = process.env.ALLOWED_GOOGLE_EMAILS || process.env.VITE_ALLOWED_GOOGLE_EMAILS || '';
  return raw
    .split(',')
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean)
    .slice(0, 2);
}

export function isDemoModeEnabled() {
  if (process.env.ALLOW_DEMO_MODE === 'false') return false;
  if (process.env.ALLOW_DEMO_MODE === 'true') return true;
  // Enabled automatically in dev or when Google Client ID isn't configured yet
  return !process.env.GOOGLE_CLIENT_ID;
}

export function signSessionToken(user) {
  const payload = {
    sub: user.id,
    email: user.email,
    exp: Date.now() + TOKEN_TTL_MS,
  };
  const encoded = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const sig = crypto.createHmac('sha256', AUTH_SECRET).update(encoded).digest('base64url');
  return `${encoded}.${sig}`;
}

export function verifySessionToken(token) {
  if (!token || typeof token !== 'string' || !token.includes('.')) return null;
  const [encoded, sig] = token.split('.');
  const expectedSig = crypto.createHmac('sha256', AUTH_SECRET).update(encoded).digest('base64url');

  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }

  try {
    const payload = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8'));
    if (!payload.sub || !payload.exp || Date.now() > payload.exp) {
      return null;
    }
    return payload;
  } catch {
    return null;
  }
}

export async function verifyGoogleIdToken(idToken) {
  if (!idToken) {
    throw new Error('Missing Google ID token.');
  }

  const res = await fetch(`https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(idToken)}`);
  if (!res.ok) {
    throw new Error('Google verification failed. Please try signing in again.');
  }

  const info = await res.json();
  if (info.email_verified !== 'true' && info.email_verified !== true) {
    throw new Error('Your Google account email is not verified.');
  }

  const expectedClientId = process.env.GOOGLE_CLIENT_ID || process.env.VITE_GOOGLE_CLIENT_ID;
  if (expectedClientId && info.aud !== expectedClientId) {
    throw new Error('Google token audience mismatch.');
  }

  return {
    email: String(info.email || '').trim().toLowerCase(),
    name: info.name || info.given_name || String(info.email).split('@')[0],
    avatarUrl: info.picture || '',
  };
}

/**
 * Enforces the strict 2-user limit:
 * 1) If ALLOWED_GOOGLE_EMAILS is configured, email must be in those 2 emails.
 * 2) Total users in database cannot exceed 2.
 */
export function assertAllowedTwoUserLogin(email) {
  const normalized = String(email || '').trim().toLowerCase();
  if (!normalized) {
    throw new Error('Email is required.');
  }

  const allowed = getAllowedEmails();
  if (allowed.length > 0 && !allowed.includes(normalized)) {
    throw new Error(`Access denied for ${normalized}. Only the 2 authorized Google accounts can sign in.`);
  }

  const existing = db.prepare('SELECT * FROM users WHERE email = ?').get(normalized);
  if (existing) {
    return existing;
  }

  const countRow = db.prepare('SELECT COUNT(*) AS cnt FROM users').get();
  if ((countRow?.cnt || 0) >= 2) {
    throw new Error('This Pixel Café strictly permits only 2 user accounts and both seats are already taken.');
  }

  return null;
}

export function authMiddleware(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7).trim() : null;
  const payload = verifySessionToken(token);
  if (!payload) {
    return res.status(401).json({ error: 'Not authenticated' });
  }

  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(payload.sub);
  if (!user) {
    return res.status(401).json({ error: 'User session no longer exists' });
  }

  req.user = user;
  next();
}
