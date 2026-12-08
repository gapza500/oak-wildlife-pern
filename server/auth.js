import { createHmac, randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';

const SESSION_COOKIE = 'oak_curator_session';
const SESSION_TTL_SECONDS = 60 * 60;

function base64urlJson(value) {
  return Buffer.from(JSON.stringify(value)).toString('base64url');
}

function safeEqualText(left, right) {
  const a = Buffer.from(String(left));
  const b = Buffer.from(String(right));
  return a.length === b.length && timingSafeEqual(a, b);
}

function sign(value, secret) {
  return createHmac('sha256', secret).update(value).digest('base64url');
}

function parseCookies(header = '') {
  return Object.fromEntries(header.split(';').map((part) => part.trim()).filter(Boolean).map((part) => {
    const separator = part.indexOf('=');
    return separator === -1 ? [part, ''] : [part.slice(0, separator), decodeURIComponent(part.slice(separator + 1))];
  }));
}

export function authConfigured(role = 'curator') {
  const prefix = role === 'member' ? 'MEMBER' : 'CURATOR';
  return Boolean(process.env[`${prefix}_USERNAME`] && process.env[`${prefix}_PASSWORD_HASH`] && process.env.SESSION_SECRET?.length >= 32);
}

export function verifyPassword(role, username, password) {
  const prefix = role === 'member' ? 'MEMBER' : 'CURATOR';
  if (!authConfigured(role) || !safeEqualText(username, process.env[`${prefix}_USERNAME`])) return false;
  const [saltHex, expectedHex] = process.env[`${prefix}_PASSWORD_HASH`].split(':');
  if (!saltHex || !expectedHex) return false;
  const actual = scryptSync(password, Buffer.from(saltHex, 'hex'), 64);
  const expected = Buffer.from(expectedHex, 'hex');
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}

export function createSession(username, role = 'curator') {
  const now = Math.floor(Date.now() / 1000);
  const payload = {
    sub: username, role,
    iat: now,
    exp: now + SESSION_TTL_SECONDS,
    csrf: randomBytes(24).toString('base64url'),
  };
  const encoded = base64urlJson(payload);
  return { token: `${encoded}.${sign(encoded, process.env.SESSION_SECRET)}`, payload };
}

export function readSession(request) {
  if ((process.env.SESSION_SECRET?.length || 0) < 32) return null;
  const token = parseCookies(request.headers.cookie)[SESSION_COOKIE];
  if (!token) return null;
  const [encoded, signature] = token.split('.');
  if (!encoded || !signature || !safeEqualText(signature, sign(encoded, process.env.SESSION_SECRET))) return null;
  try {
    const payload = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8'));
    const prefix = payload.role === 'member' ? 'MEMBER' : payload.role === 'curator' ? 'CURATOR' : null;
    if (!prefix || payload.sub !== process.env[`${prefix}_USERNAME`] || payload.exp <= Math.floor(Date.now() / 1000)) return null;
    return payload;
  } catch {
    return null;
  }
}

export function sessionCookie(token, request) {
  const forwardedHttps = request.get('x-forwarded-proto') === 'https';
  const secure = process.env.NODE_ENV === 'production' || request.secure || forwardedHttps;
  return `${SESSION_COOKIE}=${encodeURIComponent(token)}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${SESSION_TTL_SECONDS}${secure ? '; Secure' : ''}`;
}

export function clearSessionCookie(request) {
  const forwardedHttps = request.get('x-forwarded-proto') === 'https';
  const secure = process.env.NODE_ENV === 'production' || request.secure || forwardedHttps;
  return `${SESSION_COOKIE}=; Path=/; HttpOnly; SameSite=Strict; Max-Age=0${secure ? '; Secure' : ''}`;
}

export function requireCurator(request, response, next) {
  const session = readSession(request);
  if (!session || session.role !== 'curator') return response.status(401).json({ error: 'CURATOR_AUTH_REQUIRED' });
  request.curatorSession = session;
  return next();
}

export function requireMember(request, response, next) {
  const session = readSession(request);
  if (!session || !['member', 'curator'].includes(session.role)) return response.status(401).json({ error: 'MEMBER_AUTH_REQUIRED' });
  request.memberSession = session;
  request.curatorSession = session;
  return next();
}

export function requireCsrf(request, response, next) {
  const token = request.get('x-csrf-token');
  if (!token || !safeEqualText(token, request.curatorSession.csrf)) {
    return response.status(403).json({ error: 'CSRF_CHECK_FAILED' });
  }
  return next();
}

export function rateLimit({ windowMs, max, keyPrefix }) {
  const buckets = new Map();
  return (request, response, next) => {
    const now = Date.now();
    const key = `${keyPrefix}:${request.ip}`;
    const previous = buckets.get(key);
    const bucket = !previous || previous.resetAt <= now ? { count: 0, resetAt: now + windowMs } : previous;
    bucket.count += 1;
    buckets.set(key, bucket);
    response.set('RateLimit-Limit', String(max));
    response.set('RateLimit-Remaining', String(Math.max(0, max - bucket.count)));
    if (bucket.count > max) return response.status(429).json({ error: 'RATE_LIMITED' });
    return next();
  };
}

