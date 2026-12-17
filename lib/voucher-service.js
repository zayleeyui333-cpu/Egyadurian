'use strict';

const MAX_VOUCHERS = 200;
const CODE_RE = /^[A-Z0-9][A-Z0-9_-]{1,31}$/;
const ID_RE = /^[a-zA-Z0-9_-]{1,80}$/;

function normalizeCode(value) { return typeof value === 'string' ? value.trim().toUpperCase() : ''; }
function fail(status, message) { throw Object.assign(new Error(message), { status }); }

function validateVoucher(value) {
  const id = String(value?.id || '').trim();
  const code = normalizeCode(value?.code);
  const discountPercent = Number(value?.discountPercent);
  if (!ID_RE.test(id)) fail(400, 'Identitas voucher tidak valid.');
  if (!CODE_RE.test(code)) fail(400, 'Kode voucher harus 2–32 karakter dan hanya memakai huruf, angka, tanda hubung, atau garis bawah.');
  if (!Number.isInteger(discountPercent) || discountPercent < 1 || discountPercent > 100) fail(400, 'Diskon harus berupa bilangan bulat 1–100 persen.');
  if (typeof value?.active !== 'boolean') fail(400, 'Status voucher harus aktif atau nonaktif.');
  return { id, code, discountPercent, active: value.active };
}

function normalizeVoucherList(value) {
  if (!Array.isArray(value) || value.length > MAX_VOUCHERS) fail(500, 'Data voucher tidak valid.');
  const vouchers = value.map(validateVoucher);
  const ids = new Set(); const codes = new Set();
  for (const voucher of vouchers) {
    const code = normalizeCode(voucher.code);
    if (ids.has(voucher.id) || codes.has(code)) fail(500, 'Data voucher memiliki ID atau kode duplikat.');
    ids.add(voucher.id); codes.add(code);
  }
  return vouchers;
}

function saveVoucher(vouchers, input, mode = 'create') {
  const current = normalizeVoucherList(vouchers);
  const clean = validateVoucher(input);
  const index = current.findIndex(item => item.id === clean.id);
  if (mode === 'create' && index >= 0) fail(409, 'ID voucher sudah digunakan.');
  if (mode === 'update' && index < 0) fail(404, 'Voucher tidak ditemukan.');
  if (current.some(item => item.id !== clean.id && normalizeCode(item.code) === clean.code)) fail(409, 'Kode voucher sudah digunakan.');
  if (mode === 'create' && current.length >= MAX_VOUCHERS) fail(409, 'Jumlah voucher sudah mencapai batas.');
  if (mode === 'update') current[index] = clean; else current.push(clean);
  return current;
}

function removeVoucher(vouchers, id) {
  const current = normalizeVoucherList(vouchers);
  const next = current.filter(item => item.id !== String(id || ''));
  if (next.length === current.length) fail(404, 'Voucher tidak ditemukan.');
  return next;
}

function createQuote({ code = '', items, vouchers, products }) {
  if (!Array.isArray(items) || items.length < 1 || items.length > 50) fail(400, 'Keranjang tidak valid.');
  const catalog = Array.isArray(products) ? products : [];
  const grouped = new Map();
  for (const item of items) {
    const key = String(item?.productId || item?.name || '').trim();
    const quantity = Number(item?.quantity);
    if (!key || !Number.isInteger(quantity) || quantity < 1 || quantity > 99) fail(400, 'Produk atau jumlah tidak valid.');
    const product = catalog.find(candidate => String(candidate.id) === key || String(candidate.name).trim().toLocaleLowerCase('id-ID') === key.toLocaleLowerCase('id-ID'));
    if (!product || !Number.isSafeInteger(Number(product.price)) || Number(product.price) < 0) fail(422, 'Produk tidak ditemukan atau harganya tidak tersedia. Muat ulang katalog.');
    const productKey = String(product.id || product.name);
    const existing = grouped.get(productKey);
    const totalQuantity = (existing?.quantity || 0) + quantity;
    if (totalQuantity > 99) fail(400, 'Jumlah produk maksimal 99 per jenis.');
    grouped.set(productKey, { product, quantity: totalQuantity });
  }
  const lines = [...grouped.values()].map(({ product, quantity }) => ({
    productId: String(product.id || product.name), name: String(product.name), quantity,
    unitPrice: Number(product.price), lineSubtotal: Number(product.price) * quantity,
  }));
  const subtotal = lines.reduce((sum, line) => sum + line.lineSubtotal, 0);
  if (!Number.isSafeInteger(subtotal)) fail(400, 'Total keranjang terlalu besar.');
  const normalizedCode = normalizeCode(code);
  let voucher = null;
  if (normalizedCode) {
    voucher = normalizeVoucherList(vouchers).find(item => item.active && normalizeCode(item.code) === normalizedCode);
    if (!voucher) fail(422, 'Kode voucher tidak dikenal atau sedang nonaktif.');
  }
  const discountPercent = voucher?.discountPercent || 0;
  const discountAmount = Math.floor(subtotal * discountPercent / 100);
  return { lines, subtotal, voucherCode: voucher?.code || '', discountPercent, discountAmount, total: subtotal - discountAmount };
}

module.exports = { normalizeCode, validateVoucher, normalizeVoucherList, saveVoucher, removeVoucher, createQuote };
