import assert from 'node:assert/strict';

const base = process.env.SMOKE_BASE_URL || 'http://127.0.0.1:4192';
const member = { username: process.env.MEMBER_USERNAME, password: process.env.MEMBER_PASSWORD };
const curator = { username: process.env.CURATOR_USERNAME, password: process.env.CURATOR_PASSWORD };

function cookieOf(response) {
  return response.headers.get('set-cookie')?.split(';')[0] || '';
}

async function json(path, options = {}) {
  const response = await fetch(`${base}${path}`, options);
  const body = response.status === 204 ? null : await response.json();
  return { response, body };
}

assert(member.username && member.password && curator.username && curator.password, 'member and curator smoke credentials are required');

const publicBefore = await json('/api/support-venues');
assert.equal(publicBefore.response.status, 200);
const khao = publicBefore.body.venues.find((item) => item.slug === 'khao-kheow');
assert(khao, 'seeded Khao Kheow venue missing');
assert.deepEqual(khao.approved_suggestions, []);

const anonymous = await json(`/api/support-venues/${khao.id}/suggestions`, {
  method: 'POST', headers: { 'content-type': 'application/json' },
  body: JSON.stringify({ url: 'https://shopee.co.th/product/279521717/44304129534' }),
});
assert.equal(anonymous.response.status, 401);

const memberLogin = await json('/api/member/login', {
  method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(member),
});
assert.equal(memberLogin.response.status, 200);
const memberCookie = cookieOf(memberLogin.response);

const canonical = 'https://shopee.co.th/product/279521717/44304129534';
const first = await json(`/api/support-venues/${khao.id}/suggestions`, {
  method: 'POST', headers: { 'content-type': 'application/json', cookie: memberCookie, 'x-csrf-token': memberLogin.body.csrf },
  body: JSON.stringify({ url: `${canonical}?utm_source=test#details` }),
});
assert.equal(first.response.status, 202);

const duplicate = await json(`/api/support-venues/${khao.id}/suggestions`, {
  method: 'POST', headers: { 'content-type': 'application/json', cookie: memberCookie, 'x-csrf-token': memberLogin.body.csrf },
  body: JSON.stringify({ url: 'https://shopee.co.th/some-thai-slug-i.279521717.44304129534?sp_atk=tracking' }),
});
assert.equal(duplicate.response.status, 409);

const ordinaryStore = await json(`/api/support-venues/${khao.id}/suggestions`, {
  method: 'POST', headers: { 'content-type': 'application/json', cookie: memberCookie, 'x-csrf-token': memberLogin.body.csrf },
  body: JSON.stringify({ url: 'https://shopee.co.th/shop/279521717' }),
});
assert.equal(ordinaryStore.response.status, 400);

const stillPrivate = await json('/api/support-venues');
assert.deepEqual(stillPrivate.body.venues.find((item) => item.id === khao.id).approved_suggestions, []);

const curatorLogin = await json('/api/curator/login', {
  method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(curator),
});
assert.equal(curatorLogin.response.status, 200);
const curatorCookie = cookieOf(curatorLogin.response);
const pending = await json('/api/curator/suggestions', { headers: { cookie: curatorCookie } });
assert.equal(pending.response.status, 200);
const suggestion = pending.body.suggestions.find((item) => item.venue_slug === 'khao-kheow');
assert(suggestion);

const approved = await json(`/api/curator/suggestions/${suggestion.id}/approve`, {
  method: 'POST', headers: { cookie: curatorCookie, 'x-csrf-token': curatorLogin.body.csrf },
});
assert.equal(approved.response.status, 200);

const publicAfter = await json('/api/support-venues');
assert.equal(publicAfter.body.venues.find((item) => item.id === khao.id).approved_suggestions[0].url, canonical);

const chiangMai = await json('/api/support-venues', {
  method: 'POST',
  headers: { 'content-type': 'application/json', cookie: curatorCookie, 'x-csrf-token': curatorLogin.body.csrf },
  body: JSON.stringify({
    slug: 'chiang-mai', name: 'สวนสัตว์เชียงใหม่', region_label: 'เชียงใหม่',
    latitude: 18.811, longitude: 98.947, official_url: 'https://chiangmai.zoothailand.org/',
    independence_notice: 'รายการอิสระ ไม่ได้เป็นตัวแทนหรือพันธมิตรของสวนสัตว์',
  }),
});
assert([201, 409].includes(chiangMai.response.status));

console.log(JSON.stringify({ pass: true, checks: 12, canonical, pendingHiddenUntilApproval: true, chiangMaiStatus: chiangMai.response.status }));

