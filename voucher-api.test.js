'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const adminAuth = require('./lib/admin-auth');
const adminHandler = require('./api/admin/vouchers');
const publicHandler = require('./api/voucher');

const indexHtml = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');
const store = new Map();
const originalFetch = global.fetch;
process.env.SESSION_SECRET = 'voucher-api-unit-test-secret-at-least-32-characters';
process.env.GITHUB_TOKEN = 'test-token-not-a-real-secret';
global.fetch = async (input, options = {}) => {
  const url = new URL(String(input));
  if (url.hostname !== 'api.github.com') throw new Error('Unexpected network request in unit test.');
  if (options.method === 'PUT') {
    const payload = JSON.parse(options.body);
    const value = Buffer.from(payload.content, 'base64').toString('utf8');
    store.set(url.pathname, { content: value, sha: 'test-sha' });
    return { ok: true, status: 200, json: async () => ({ content: { sha: 'test-sha' } }) };
  }
  if (url.pathname.endsWith('/contents/index.html')) {
    return { ok: true, status: 200, json: async () => ({ content: Buffer.from(indexHtml).toString('base64'), sha: 'index-sha' }) };
  }
  const stored = store.get(url.pathname);
  if (!stored) return { ok: false, status: 404, json: async () => ({ message: 'Not Found' }) };
  return { ok: true, status: 200, json: async () => ({ content: Buffer.from(stored.content).toString('base64'), sha: stored.sha }) };
};

function responseMock() {
  return { headers: {}, setHeader(name, value) { this.headers[name] = value; }, end(body) { this.body = body; }, json() { return JSON.parse(this.body || '{}'); } };
}
function request(method, body, authenticated = false, origin = 'http://localhost:4173') {
  const host = 'localhost:4173';
  const req = { method, body, headers: { host, origin, cookie: '' } };
  if (authenticated) req.headers.cookie = `${adminAuth.COOKIE_NAME}=${encodeURIComponent(adminAuth.createSession())}`;
  return req;
}

test('voucher admin API requires admin session and same-origin writes', async () => {
  const unauth = responseMock();
  await adminHandler(request('GET', null, false), unauth);
  assert.equal(unauth.statusCode, 401);
  const crossOrigin = responseMock();
  await adminHandler(request('POST', { code: 'MURAH', discountPercent: 10, active: true }, true, 'https://attacker.example'), crossOrigin);
  assert.equal(crossOrigin.statusCode, 403);
});

test('authenticated admin CRUD persists validated vouchers through the mocked GitHub adapter', async () => {
  const list = responseMock();
  await adminHandler(request('GET', null, true), list);
  assert.deepEqual(list.json().vouchers, [], JSON.stringify({ status: list.statusCode, body: list.json() }));
  const created = responseMock();
  await adminHandler(request('POST', { code: 'MURAH', discountPercent: 10, active: true }, true), created);
  assert.equal(created.statusCode, 200);
  const voucher = created.json().vouchers[0];
  assert.equal(voucher.code, 'MURAH');
  assert.equal(typeof voucher.id, 'string');
  const disabled = responseMock();
  await adminHandler(request('PATCH', { ...voucher, code: 'MURAH15', discountPercent: 15, active: false }, true), disabled);
  assert.equal(disabled.json().vouchers[0].code, 'MURAH15');
  assert.equal(disabled.json().vouchers[0].discountPercent, 15);
  assert.equal(disabled.json().vouchers[0].active, false);
  const enabled = responseMock();
  await adminHandler(request('PATCH', { ...disabled.json().vouchers[0], active: true }, true), enabled);
  assert.equal(enabled.json().vouchers[0].active, true);
  const deleted = responseMock();
  await adminHandler(request('DELETE', { id: voucher.id }, true), deleted);
  assert.deepEqual(deleted.json().vouchers, []);
});

test('public quote uses catalog prices and stored discount, ignoring browser discount fields', async () => {
  const created = responseMock();
  await adminHandler(request('POST', { code: 'MAKANDURIAN', discountPercent: 20, active: true }, true), created);
  const musang = { productId: 'musang', quantity: 1 };
  const blackthorn = { productId: 'blackthorn', quantity: 1 };
  const res = responseMock();
  const req = request('POST', { code: 'makandurian', discountPercent: 99, items: [musang, blackthorn] }, false);
  await publicHandler(req, res);
  assert.equal(res.statusCode, 200, JSON.stringify(res.json()));
  assert.equal(res.json().quote.subtotal, 400000);
  assert.equal(res.json().quote.discountPercent, 20);
  assert.equal(res.json().quote.discountAmount, 80000);
  assert.equal(res.json().quote.total, 320000);
});

test('public quote endpoint applies a per-IP burst limit', async () => {
  for (let attempt = 0; attempt < 60; attempt += 1) {
    const res = responseMock();
    const req = request('POST', { items: [{ productId: 'musang', quantity: 1 }] }, false);
    req.headers['x-real-ip'] = '198.51.100.42';
    await publicHandler(req, res);
    assert.equal(res.statusCode, 200);
  }
  const limited = responseMock();
  const req = request('POST', { items: [{ productId: 'musang', quantity: 1 }] }, false);
  req.headers['x-real-ip'] = '198.51.100.42';
  await publicHandler(req, limited);
  assert.equal(limited.statusCode, 429);
});

test.after(() => { global.fetch = originalFetch; delete process.env.SESSION_SECRET; delete process.env.GITHUB_TOKEN; });
