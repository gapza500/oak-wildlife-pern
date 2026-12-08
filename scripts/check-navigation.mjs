import { readFile } from 'node:fs/promises';

const files = Object.fromEntries(await Promise.all([
  'client/src/App.jsx',
  'client/src/SiteNavigation.jsx',
  'client/src/HomeRoute.jsx',
  'client/src/AvenzooRoutes.jsx',
  'client/src/CameraRoute.jsx',
  'client/src/VisitorInfoRoutes.jsx',
  'client/src/CommunityRoutes.jsx',
].map(async (path) => [path, await readFile(path, 'utf8')])));

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

const navigation = files['client/src/SiteNavigation.jsx'];
for (const route of ['/home', '/', '/ar', '/animals']) {
  assert(navigation.includes(`to: '${route}'`), `primary navigation is missing ${route}`);
}
for (const route of ['/quiz', '/passport', '/activities', '/showtime', '/tickets', '/more', '/membership', '/adopt', '/login']) {
  assert(navigation.includes(`to: '${route}'`), `secondary navigation is missing ${route}`);
}

assert(files['client/src/App.jsx'].includes('<SiteNavigation tone="dark" />'), 'map is missing shared navigation');
assert(files['client/src/HomeRoute.jsx'].includes('<SiteNavigation />'), 'home is missing shared navigation');
assert(files['client/src/AvenzooRoutes.jsx'].includes('<SiteNavigation />'), 'Avenzoo features are missing shared navigation');
assert(files['client/src/CameraRoute.jsx'].includes('<SiteNavigation />'), 'camera is missing shared navigation');
assert(files['client/src/VisitorInfoRoutes.jsx'].includes('<SiteNavigation />'), 'visitor pages are missing shared navigation');
assert(files['client/src/CommunityRoutes.jsx'].includes('<SiteNavigation />'), 'community pages are missing shared navigation');

const activityKey = files['client/src/VisitorInfoRoutes.jsx'].match(/const INTEREST_KEY = '([^']+)'/)?.[1];
const summaryKey = files['client/src/CommunityRoutes.jsx'].match(/const INTEREST_KEY = '([^']+)'/)?.[1];
assert(activityKey && activityKey === summaryKey, 'Activities and More must share one localStorage key');
assert(files['client/src/CommunityRoutes.jsx'].includes('interests: readJson(INTEREST_KEY, [])'), 'More does not read the shared activity key');

assert(!files['client/src/HomeRoute.jsx'].includes('href="/preview/exhibit'), 'home contains a hard-coded basename link');
assert(!files['client/src/HomeRoute.jsx'].includes('</a>)}'), 'home destination links have mismatched closing tags');
assert(!files['client/src/CameraRoute.jsx'].includes('href="/preview/exhibit'), 'camera contains a hard-coded basename link');

console.log(JSON.stringify({
  result: 'PASS',
  primaryRoutes: 4,
  secondaryRoutes: 9,
  sharedShells: 6,
  activityInterestKey: activityKey,
}, null, 2));
