'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { normalizeCode, normalizeVoucherList, saveVoucher, removeVoucher, createQuote } = require('./lib/voucher-service');
const products = [
  { id: 'musang', name: 'Musang King Premium', price: 180000 },
  { id: 'blackthorn', name: 'Black Thorn', price: 220000 },
];
const vouchers = [
  { id: 'v10', code: 'MURAH', discountPercent: 10, active: true },
  { id: 'v20', code: 'MAKANDURIAN', discountPercent: 20, active: true },
  { id: 'off', code: 'NONAKTIF', discountPercent: 15, active: false },
];

test('voucher code is case-insensitive', () => assert.equal(normalizeCode(' murah '), 'MURAH'));
test('admin CRUD validation rejects duplicate codes', () => {
  let list = saveVoucher(vouchers, { id: 'new', code: 'BARU20', discountPercent: 20, active: true });
  list = saveVoucher(list, { id: 'new', code: 'BARU15', discountPercent: 15, active: false }, 'update');
  assert.equal(list.find(item => item.id === 'new').active, false);
  assert.throws(() => saveVoucher(list, { id: 'x', code: 'murah', discountPercent: 5, active: true }), /sudah digunakan/i);
  assert.equal(removeVoucher(list, 'new').some(item => item.id === 'new'), false);
});
test('MURAH 10 percent uses the server catalog subtotal', () => {
  const quote = createQuote({ code: 'murah', items: [{ productId: 'musang', quantity: 1 }, { productId: 'blackthorn', quantity: 1 }], vouchers, products });
  assert.deepEqual([quote.subtotal, quote.discountPercent, quote.discountAmount, quote.total], [400000, 10, 40000, 360000]);
});
test('MAKANDURIAN 20 percent is not taken from client-supplied discount values', () => {
  const input = { code: 'MAKANDURIAN', discountPercent: 99, items: [{ productId: 'musang', quantity: 1 }, { productId: 'blackthorn', quantity: 1 }] };
  const first = createQuote({ ...input, vouchers, products });
  const second = createQuote({ ...input, vouchers, products });
  assert.deepEqual([first.discountPercent, first.discountAmount, first.total], [20, 80000, 320000]);
  assert.deepEqual(second, first);
});
test('unknown and inactive vouchers are rejected; absent code receives no discount', () => {
  assert.equal(createQuote({ items: [{ productId: 'musang', quantity: 1 }], vouchers, products }).total, 180000);
  assert.throws(() => createQuote({ code: 'UNKNOWN', items: [{ productId: 'musang', quantity: 1 }], vouchers, products }), /tidak dikenal|nonaktif/i);
  assert.throws(() => createQuote({ code: 'NONAKTIF', items: [{ productId: 'musang', quantity: 1 }], vouchers, products }), /tidak dikenal|nonaktif/i);
});
test('bad product IDs, quantities, and invalid stored vouchers are rejected', () => {
  assert.throws(() => createQuote({ items: [{ productId: 'missing', quantity: 1 }], vouchers, products }), /tidak ditemukan/i);
  assert.throws(() => createQuote({ items: [{ productId: 'musang', quantity: 1.5 }], vouchers, products }), /tidak valid/i);
  assert.throws(() => normalizeVoucherList([...vouchers, { id: 'dup', code: 'murah', discountPercent: 5, active: true }]), /duplikat/i);
  assert.throws(() => normalizeVoucherList([{ id: 'bad', code: 'BADCODE', discountPercent: 101, active: true }]), /1–100/i);
});
