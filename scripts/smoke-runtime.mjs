const baseUrl = (process.env.TEST_BASE_URL || 'http://127.0.0.1:4192').replace(/\/$/, '');
const allowApiUnavailable = process.env.ALLOW_API_UNAVAILABLE === '1';

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

async function request(pathname, options = {}) {
  const response = await fetch(`${baseUrl}${pathname}`, options);
  const body = await response.text();
  return {
    pathname,
    status: response.status,
    contentType: response.headers.get('content-type') || '',
    location: response.headers.get('location') || '',
    body,
  };
}

const root = await request('/', { redirect: 'manual' });
assert(root.status === 302, `root returned ${root.status}`);
assert(root.location === '/preview/exhibit/', `root redirected to ${root.location}`);

for (const legacyPath of ['/preview/', '/preview/play/']) {
  const legacy = await request(legacyPath, { redirect: 'manual' });
  assert(legacy.status === 404, `${legacyPath} returned ${legacy.status}`);
  assert(JSON.parse(legacy.body).error === 'LEGACY_ROUTE_NOT_SHIPPED', `${legacyPath} returned the wrong error`);
}

const entry = await request('/preview/exhibit/');
assert(entry.status === 200, `entry returned ${entry.status}`);
assert(entry.contentType.includes('text/html'), 'entry did not return HTML');
assert(entry.body.includes('<div id="root"></div>'), 'entry is missing the React root');

const deepLink = await request('/preview/exhibit/exhibits/seagrass');
assert(deepLink.status === 200, `deep link returned ${deepLink.status}`);
assert(deepLink.body === entry.body, 'deep link did not return the same SPA shell');

const featureRoutes = [
  '/preview/exhibit/home',
  '/preview/exhibit/ar',
  '/preview/exhibit/animals?zone=wildlife',
  '/preview/exhibit/quiz',
  '/preview/exhibit/passport',
  '/preview/exhibit/more',
  '/preview/exhibit/activities',
  '/preview/exhibit/showtime',
  '/preview/exhibit/tickets',
  '/preview/exhibit/login',
  '/preview/exhibit/membership',
  '/preview/exhibit/adopt',
  '/preview/exhibit/curator',
];
for (const pathname of featureRoutes) {
  const feature = await request(pathname);
  assert(feature.status === 200, `${pathname} returned ${feature.status}`);
  assert(feature.body === entry.body, `${pathname} did not return the same SPA shell`);
}

const assetPaths = [...entry.body.matchAll(/(?:src|href)="(\/preview\/exhibit\/assets\/[^"]+)"/g)]
  .map((match) => match[1]);
assert(assetPaths.length >= 2, 'entry did not reference the built JS and CSS assets');

const assets = [];
for (const assetPath of assetPaths) {
  const asset = await request(assetPath);
  assert(asset.status === 200, `${assetPath} returned ${asset.status}`);
  assert(asset.body.length > 0, `${assetPath} was empty`);
  assets.push({
    path: assetPath,
    status: asset.status,
    contentType: asset.contentType,
    bytes: Buffer.byteLength(asset.body),
  });
}

const api = await request('/api/exhibits');
let apiMode;
if (api.status === 200) {
  const payload = JSON.parse(api.body);
  assert(Array.isArray(payload.exhibits), 'API response is missing exhibits[]');
  assert(payload.exhibits.length === 6, `API returned ${payload.exhibits.length} exhibits, expected 6`);
  const slugs = payload.exhibits.map((exhibit) => exhibit.slug).sort();
  assert(JSON.stringify(slugs) === JSON.stringify([
    'camera-tower',
    'dark-beach',
    'elephant-road',
    'rest-table',
    'seagrass',
    'songkhla-dolphin',
  ]), `API returned unexpected slugs: ${slugs.join(', ')}`);

  for (const slug of ['rest-table', 'seagrass']) {
    const detail = await request(`/api/exhibits/${slug}`);
    assert(detail.status === 200, `detail ${slug} returned ${detail.status}`);
    const detailPayload = JSON.parse(detail.body);
    assert(detailPayload.exhibit?.slug === slug, `detail ${slug} returned the wrong record`);
  }

  const missing = await request('/api/exhibits/not-a-real-exhibit');
  assert(missing.status === 404, `missing exhibit returned ${missing.status}`);
  apiMode = 'postgres-connected';
} else {
  assert(allowApiUnavailable, `API returned ${api.status}; set ALLOW_API_UNAVAILABLE=1 only for the documented DB-failure smoke`);
  assert(api.status === 503, `API failure returned ${api.status}, expected 503`);
  const payload = JSON.parse(api.body);
  assert(payload.error === 'EXHIBIT_DATA_UNAVAILABLE', 'API failure contract changed');
  apiMode = 'expected-db-unavailable';
}

console.log(JSON.stringify({
  result: 'PASS',
  baseUrl,
  root: { status: root.status, location: root.location },
  legacyRoutes: ['/preview/', '/preview/play/'].map((pathname) => ({ pathname, status: 404 })),
  entry: { status: entry.status, contentType: entry.contentType },
  deepLink: { status: deepLink.status, sameShell: true },
  featureRoutes: featureRoutes.map((pathname) => ({ pathname, status: 200, sameShell: true })),
  assets,
  api: { status: api.status, mode: apiMode },
}, null, 2));

