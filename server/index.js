import express from 'express';
import fs from 'node:fs/promises';
import path from 'node:path';
import { randomUUID } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import {
  approveSuggestion,
  createLinkSuggestion,
  createSupportVenue,
  getExhibit,
  listExhibits,
  listSupportVenues,
  listPendingSuggestions,
  pool,
} from './db.js';
import {
  authConfigured,
  clearSessionCookie,
  createSession,
  rateLimit,
  readSession,
  requireCsrf,
  requireCurator,
  requireMember,
  sessionCookie,
  verifyPassword,
} from './auth.js';

const app = express();
const port = Number(process.env.PORT || 4192);
const host = process.env.HOST || '127.0.0.1';
const here = path.dirname(fileURLToPath(import.meta.url));
const dist = path.resolve(here, '../dist');
const uploadDir = path.resolve(process.env.UPLOAD_DIR || path.join(here, '../var/support-images'));

app.set('trust proxy', 1);
app.use(express.json({ limit: '3mb' }));
app.use((_request, response, next) => {
  response.set('X-Content-Type-Options', 'nosniff');
  response.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  response.set('X-Frame-Options', 'DENY');
  next();
});

function httpsUrl(value, { required = false } = {}) {
  if (!value && !required) return null;
  try {
    const parsed = new URL(value);
    if (parsed.protocol !== 'https:' || parsed.username || parsed.password) return null;
    return parsed.toString();
  } catch {
    return null;
  }
}

function boundedText(value, max, required = false) {
  const text = String(value || '').trim();
  if ((required && !text) || text.length > max) return null;
  return text || null;
}

export function canonicalShopeeProductUrl(value) {
  const submitted = httpsUrl(value, { required: true });
  if (!submitted) return null;
  const parsed = new URL(submitted);
  if (!['shopee.co.th', 'www.shopee.co.th'].includes(parsed.hostname.toLowerCase())) return null;
  const direct = parsed.pathname.match(/^\/product\/(\d+)\/(\d+)\/?$/);
  const slugged = parsed.pathname.match(/-i\.(\d+)\.(\d+)\/?$/);
  const ids = direct || slugged;
  if (!ids) return null;
  return `https://shopee.co.th/product/${ids[1]}/${ids[2]}`;
}

async function saveImage(dataUrl) {
  if (!dataUrl) return null;
  const match = /^data:image\/(png|jpeg|webp);base64,([A-Za-z0-9+/=]+)$/.exec(dataUrl);
  if (!match) throw new Error('INVALID_IMAGE');
  const bytes = Buffer.from(match[2], 'base64');
  if (!bytes.length || bytes.length > 2 * 1024 * 1024) throw new Error('INVALID_IMAGE');
  const ext = match[1] === 'jpeg' ? 'jpg' : match[1];
  const filename = `${randomUUID()}.${ext}`;
  await fs.mkdir(uploadDir, { recursive: true });
  await fs.writeFile(path.join(uploadDir, filename), bytes, { flag: 'wx' });
  return `/preview/exhibit/uploads/${filename}`;
}

// The public entry is the six-stop exhibition. Legacy experiment routes are
// intentionally not shipped in this release, so visitors cannot fall back
// into the old hub or decision-game prototype.
app.get('/', (_request, response) => {
  response.redirect(302, '/preview/exhibit/');
});

app.get(['/preview', '/preview/', '/preview/play', '/preview/play/'], (_request, response) => {
  response.status(404).json({ error: 'LEGACY_ROUTE_NOT_SHIPPED' });
});

app.get('/api/exhibits', async (_request, response) => {
  try {
    response.json({ exhibits: await listExhibits() });
  } catch (error) {
    console.error('GET /api/exhibits failed', error.message);
    response.status(503).json({ error: 'EXHIBIT_DATA_UNAVAILABLE' });
  }
});

app.get('/api/exhibits/:slug', async (request, response) => {
  try {
    const exhibit = await getExhibit(request.params.slug);
    if (!exhibit) return response.status(404).json({ error: 'EXHIBIT_NOT_FOUND' });
    return response.json({ exhibit });
  } catch (error) {
    console.error('GET /api/exhibits/:slug failed', error.message);
    return response.status(503).json({ error: 'EXHIBIT_DATA_UNAVAILABLE' });
  }
});

app.get('/api/support-venues', async (_request, response) => {
  try {
    response.json({ venues: await listSupportVenues() });
  } catch (error) {
    console.error('GET /api/support-venues failed', error.message);
    response.status(503).json({ error: 'SUPPORT_DATA_UNAVAILABLE' });
  }
});

app.get('/api/curator/session', (request, response) => {
  response.set('Cache-Control', 'no-store');
  const session = readSession(request);
  response.json(session?.role === 'curator'
    ? { authenticated: true, username: session.sub, csrf: session.csrf }
    : { authenticated: false });
});

app.post('/api/curator/login', rateLimit({ windowMs: 15 * 60 * 1000, max: 5, keyPrefix: 'login' }), (request, response) => {
  if (!authConfigured()) return response.status(503).json({ error: 'CURATOR_AUTH_NOT_CONFIGURED' });
  const username = boundedText(request.body?.username, 80, true);
  const password = boundedText(request.body?.password, 300, true);
  if (!username || !password || !verifyPassword('curator', username, password)) {
    return response.status(401).json({ error: 'INVALID_CREDENTIALS' });
  }
  const { token, payload } = createSession(username, 'curator');
  response.set('Set-Cookie', sessionCookie(token, request));
  return response.json({ authenticated: true, username, csrf: payload.csrf });
});

app.get('/api/member/session', (request, response) => {
  response.set('Cache-Control', 'no-store');
  const session = readSession(request);
  response.json(session && ['member', 'curator'].includes(session.role)
    ? { authenticated: true, username: session.sub, role: session.role, csrf: session.csrf }
    : { authenticated: false });
});

app.post('/api/member/login', rateLimit({ windowMs: 15 * 60 * 1000, max: 5, keyPrefix: 'member-login' }), (request, response) => {
  if (!authConfigured('member')) return response.status(503).json({ error: 'MEMBER_AUTH_NOT_CONFIGURED' });
  const username = boundedText(request.body?.username, 80, true);
  const password = boundedText(request.body?.password, 300, true);
  if (!username || !password || !verifyPassword('member', username, password)) {
    return response.status(401).json({ error: 'INVALID_CREDENTIALS' });
  }
  const { token, payload } = createSession(username, 'member');
  response.set('Set-Cookie', sessionCookie(token, request));
  return response.json({ authenticated: true, username, role: 'member', csrf: payload.csrf });
});

app.post('/api/member/logout', requireMember, requireCsrf, (request, response) => {
  response.set('Set-Cookie', clearSessionCookie(request));
  response.status(204).end();
});

app.post('/api/curator/logout', requireCurator, requireCsrf, (request, response) => {
  response.set('Set-Cookie', clearSessionCookie(request));
  response.status(204).end();
});

app.get('/api/curator/suggestions', requireCurator, async (_request, response) => {
  try {
    response.json({ suggestions: await listPendingSuggestions() });
  } catch {
    response.status(500).json({ error: 'READ_FAILED' });
  }
});

app.post('/api/curator/suggestions/:id/approve', requireCurator, requireCsrf, async (request, response) => {
  try {
    const id = Number(request.params.id);
    if (!Number.isSafeInteger(id) || id < 1) return response.status(400).json({ error: 'INVALID_SUGGESTION' });
    const suggestion = await approveSuggestion(id, request.curatorSession.sub);
    if (!suggestion) return response.status(404).json({ error: 'PENDING_SUGGESTION_NOT_FOUND' });
    return response.json({ suggestion });
  } catch {
    return response.status(500).json({ error: 'WRITE_FAILED' });
  }
});

app.post('/api/support-venues', rateLimit({ windowMs: 15 * 60 * 1000, max: 20, keyPrefix: 'curator-write' }), requireCurator, requireCsrf, async (request, response) => {
  let storedImage = null;
  try {
    const body = request.body || {};
    const slug = boundedText(body.slug, 60, true);
    const name = boundedText(body.name, 140, true);
    const region = boundedText(body.region_label, 120, true);
    const officialUrl = httpsUrl(body.official_url, { required: true });
    const supportUrl = httpsUrl(body.support_url);
    const productUrl = httpsUrl(body.external_product_url);
    const imageSourceUrl = httpsUrl(body.image_source_url);
    const latitude = Number(body.latitude);
    const longitude = Number(body.longitude);
    if (!slug?.match(/^[a-z0-9-]+$/) || !name || !region || !officialUrl
      || !Number.isFinite(latitude) || latitude < 5 || latitude > 21
      || !Number.isFinite(longitude) || longitude < 96.5 || longitude > 106.5) {
      return response.status(400).json({ error: 'INVALID_VENUE' });
    }
    const imageAuthor = boundedText(body.image_author, 160);
    const imageLicense = boundedText(body.image_license, 100);
    if (body.image_data_url && (!imageAuthor || !imageLicense || !imageSourceUrl)) {
      return response.status(400).json({ error: 'IMAGE_CREDIT_REQUIRED' });
    }
    storedImage = await saveImage(body.image_data_url);
    const venue = await createSupportVenue({
      slug, name, region_label: region, latitude, longitude, official_url: officialUrl,
      support_url: supportUrl, support_label: boundedText(body.support_label, 120),
      support_verified: Boolean(body.support_verified && supportUrl),
      external_product_url: productUrl, external_product_label: boundedText(body.external_product_label, 120),
      image_path: storedImage, image_author: imageAuthor, image_license: imageLicense,
      image_source_url: imageSourceUrl,
      independence_notice: boundedText(body.independence_notice, 240) || 'รายการอิสระ ไม่ได้เป็นตัวแทนหรือพันธมิตรของสวนสัตว์',
    }, request.curatorSession.sub);
    return response.status(201).json({ venue });
  } catch (error) {
    if (storedImage) await fs.unlink(path.join(uploadDir, path.basename(storedImage))).catch(() => {});
    const status = error.code === '23505' ? 409 : error.message === 'INVALID_IMAGE' ? 400 : 500;
    return response.status(status).json({ error: status === 409 ? 'VENUE_ALREADY_EXISTS' : status === 400 ? 'INVALID_IMAGE' : 'WRITE_FAILED' });
  }
});

app.post('/api/support-venues/:id/suggestions', rateLimit({ windowMs: 60 * 60 * 1000, max: 8, keyPrefix: 'suggestion' }), requireMember, requireCsrf, async (request, response) => {
  try {
    const venueId = Number(request.params.id);
    const submitted = boundedText(request.body?.url, 1200, true);
    const normalized = canonicalShopeeProductUrl(submitted);
    if (!Number.isSafeInteger(venueId) || venueId < 1 || !submitted || !normalized) return response.status(400).json({ error: 'FULL_SHOPEE_PRODUCT_URL_REQUIRED' });
    const suggestion = await createLinkSuggestion(venueId, normalized, normalized);
    if (!suggestion) return response.status(409).json({ error: 'DUPLICATE_OR_UNKNOWN_VENUE' });
    return response.status(202).json({ status: 'pending' });
  } catch (error) {
    console.error('POST support suggestion failed', error.message);
    return response.status(500).json({ error: 'SUGGESTION_FAILED' });
  }
});

app.use('/preview/exhibit/uploads', express.static(uploadDir, { fallthrough: false, index: false }));

app.use('/preview/exhibit', express.static(dist));
app.get(/^\/preview\/exhibit(?:\/.*)?$/, (_request, response) => {
  response.sendFile(path.join(dist, 'index.html'));
});

const server = app.listen(port, host, () => {
  console.log(`Teacher Oak PERN preview listening on http://${host}:${port}/preview/exhibit/`);
});

function shutdown() {
  server.close(async () => {
    await pool.end();
    process.exit(0);
  });
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);

export { app };

