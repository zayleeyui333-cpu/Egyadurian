'use strict';

const { sendJson, isSameOrigin } = require('../lib/admin-auth');
const { getFile } = require('../lib/github-repo');
const { getAdminData } = require('./admin/content');
const { readVoucherStore } = require('../lib/voucher-store');
const { createQuote } = require('../lib/voucher-service');
// Best-effort per warm function instance; pair with a Vercel Firewall rate rule in production.
const quoteAttempts = new Map();
const QUOTE_WINDOW_MS = 60 * 1000;
const QUOTE_LIMIT = 60;

function rateLimitKey(req) {
  return String(req.headers['x-real-ip'] || req.headers['x-forwarded-for'] || 'unknown').split(',')[0].trim().slice(0, 80);
}
function allowQuote(req) {
  const now = Date.now();
  const key = rateLimitKey(req);
  const bucket = quoteAttempts.get(key);
  if (!bucket || now - bucket.startedAt >= QUOTE_WINDOW_MS) {
    quoteAttempts.set(key, { startedAt: now, count: 1 });
    if (quoteAttempts.size > 5000) {
      for (const [ip, item] of quoteAttempts) if (now - item.startedAt >= QUOTE_WINDOW_MS) quoteAttempts.delete(ip);
      while (quoteAttempts.size > 5000) quoteAttempts.delete(quoteAttempts.keys().next().value);
    }
    return true;
  }
  if (bucket.count >= QUOTE_LIMIT) return false;
  bucket.count += 1;
  return true;
}

module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store, max-age=0');
  if (req.method !== 'POST') return sendJson(res, 405, { ok: false, message: 'Metode tidak diizinkan.' });
  if (!isSameOrigin(req)) return sendJson(res, 403, { ok: false, message: 'Permintaan ditolak.' });
  if (!allowQuote(req)) return sendJson(res, 429, { ok: false, message: 'Terlalu banyak pemeriksaan harga. Coba lagi sebentar.' });
  try {
    const [catalogFile, stored] = await Promise.all([getFile('index.html'), readVoucherStore()]);
    const catalog = getAdminData(catalogFile.content);
    const body = req.body && typeof req.body === 'object' && !Array.isArray(req.body) ? req.body : {};
    const quote = createQuote({ code: body.code, items: body.items, vouchers: stored.vouchers, products: catalog.products });
    return sendJson(res, 200, { ok: true, quote });
  } catch (error) {
    const status = Number.isInteger(error.status) ? error.status : 500;
    return sendJson(res, status, { ok: false, message: status >= 500 ? 'Harga atau voucher belum dapat diverifikasi oleh server.' : error.message });
  }
};
