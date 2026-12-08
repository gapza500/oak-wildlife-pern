import assert from 'node:assert/strict';

const base = process.env.SMOKE_BASE_URL || 'http://127.0.0.1:4192';
async function request(path, options = {}) {
  const response = await fetch(`${base}${path}`, options);
  const body = response.status === 204 ? null : await response.json();
  return { response, body, cookie: response.headers.get('set-cookie')?.split(';')[0] || '' };
}

const member = await request('/api/member/login', {
  method: 'POST', headers: { 'content-type': 'application/json' },
  body: JSON.stringify({ username: process.env.MEMBER_USERNAME, password: process.env.MEMBER_PASSWORD }),
});
assert.equal(member.response.status, 200);
const memberCreate = await request('/api/support-venues', {
  method: 'POST', headers: { cookie: member.cookie, 'content-type': 'application/json', 'x-csrf-token': member.body.csrf }, body: '{}',
});
assert.equal(memberCreate.response.status, 401);
const memberReview = await request('/api/curator/suggestions', { headers: { cookie: member.cookie } });
assert.equal(memberReview.response.status, 401);

const curator = await request('/api/curator/login', {
  method: 'POST', headers: { 'content-type': 'application/json' },
  body: JSON.stringify({ username: process.env.CURATOR_USERNAME, password: process.env.CURATOR_PASSWORD }),
});
assert.equal(curator.response.status, 200);
const noCsrf = await request('/api/support-venues', {
  method: 'POST', headers: { cookie: curator.cookie, 'content-type': 'application/json' }, body: '{}',
});
assert.equal(noCsrf.response.status, 403);

console.log(JSON.stringify({ pass: true, memberCannotCreateVenue: true, memberCannotReview: true, curatorWriteRequiresCsrf: true }));

