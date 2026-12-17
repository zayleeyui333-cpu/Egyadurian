'use strict';

const crypto = require('node:crypto');
const { sendJson, requireAdmin, isSameOrigin } = require('../../lib/admin-auth');
const { readVoucherStore, writeVoucherStore } = require('../../lib/voucher-store');
const { saveVoucher, removeVoucher } = require('../../lib/voucher-service');

module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store, max-age=0');
  if (!['GET', 'POST', 'PATCH', 'DELETE'].includes(req.method)) return sendJson(res, 405, { ok: false, message: 'Metode tidak diizinkan.' });
  if (!requireAdmin(req, res)) return;
  if (req.method !== 'GET' && !isSameOrigin(req)) return sendJson(res, 403, { ok: false, message: 'Permintaan ditolak.' });
  try {
    const stored = await readVoucherStore();
    if (req.method === 'GET') return sendJson(res, 200, { ok: true, vouchers: stored.vouchers });
    const body = req.body && typeof req.body === 'object' && !Array.isArray(req.body) ? req.body : {};
    let vouchers; let message;
    if (req.method === 'POST') {
      vouchers = saveVoucher(stored.vouchers, { ...body, id: crypto.randomUUID() }, 'create');
      message = 'Create EGYA DURIAN voucher';
    } else if (req.method === 'PATCH') {
      vouchers = saveVoucher(stored.vouchers, body, 'update');
      message = 'Update EGYA DURIAN voucher';
    } else {
      vouchers = removeVoucher(stored.vouchers, body.id);
      message = 'Delete EGYA DURIAN voucher';
    }
    await writeVoucherStore(vouchers, stored.sha, message);
    return sendJson(res, 200, { ok: true, vouchers, message: 'Perubahan voucher disimpan.' });
  } catch (error) {
    const status = Number.isInteger(error.status) ? error.status : 500;
    const conflict = status === 409 && /\bsha\b|conflict/i.test(String(error.message || ''));
    return sendJson(res, status, {
      ok: false,
      code: conflict ? 'VOUCHER_CONFLICT' : 'VOUCHER_REJECTED',
      message: status >= 500 ? 'Gagal membaca atau menyimpan voucher. Periksa konfigurasi server.' : error.message,
    });
  }
};
