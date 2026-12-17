'use strict';

const { getFile, putFile } = require('./github-repo');
const { normalizeVoucherList } = require('./voucher-service');
const PATH = 'data/vouchers.json';

async function readVoucherStore() {
  try {
    const file = await getFile(PATH);
    let parsed;
    try { parsed = JSON.parse(file.content); }
    catch { throw Object.assign(new Error('Penyimpanan voucher tidak dapat dibaca sebagai JSON.'), { status: 500 }); }
    return { vouchers: normalizeVoucherList(parsed), sha: file.sha };
  } catch (error) {
    if (error.status === 404) return { vouchers: [], sha: null };
    throw error;
  }
}

async function writeVoucherStore(vouchers, sha, message) {
  const clean = normalizeVoucherList(vouchers);
  await putFile(PATH, `${JSON.stringify(clean, null, 2)}\n`, message, sha || undefined);
}

module.exports = { readVoucherStore, writeVoucherStore };
