const crypto = require('crypto');

function slugify(value = '') {
  return String(value)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

function generateOrderNumber() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  const rand = crypto.randomInt(1000, 9999);
  return `QK-${y}${m}${d}-${rand}`;
}

function computeDiscountPercent(originalPrice, price) {
  const orig = Number(originalPrice) || 0;
  const sell = Number(price) || 0;
  if (orig <= 0 || sell >= orig) return 0;
  return Math.round(((orig - sell) / orig) * 10000) / 100;
}

function escapeCsvCell(value) {
  if (value === null || value === undefined) return '';
  const str = String(value);
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function toCsv(headers, rows) {
  const headLine = headers.map((h) => escapeCsvCell(h.label)).join(',');
  const dataLines = rows.map((row) =>
    headers.map((h) => escapeCsvCell(row[h.key])).join(',')
  );
  return [headLine, ...dataLines].join('\n');
}

function formatINR(amount) {
  const num = Number(amount) || 0;
  return `Rs. ${num.toFixed(2)}`;
}

async function getStoreSettingsMap(pool) {
  try {
    const [rows] = await pool.query('SELECT setting_key, setting_value FROM store_settings');
    const map = {};
    for (const row of rows) {
      map[row.setting_key] = row.setting_value;
    }
    return {
      delivery_fee: Number(map.delivery_fee ?? 25),
      free_delivery_threshold: Number(map.free_delivery_threshold ?? 299),
      handling_fee: Number(map.handling_fee ?? 5),
      default_eta_minutes: Number(map.default_eta_minutes ?? 12),
      delivery_partner_payout: Number(map.delivery_partner_payout ?? 35),
      dark_store_address:
        map.dark_store_address ||
        'QuickKart Dark Store #14, Koramangala 4th Block, Bengaluru 560034',
      store_name: map.store_name || 'QuickKart',
      store_tagline: map.store_tagline || 'Groceries delivered in 10 minutes',
      support_email: map.support_email || 'support@quickkart.in',
      support_phone: map.support_phone || '+91 80-4567-8900',
    };
  } catch {
    return {
      delivery_fee: 25,
      free_delivery_threshold: 299,
      handling_fee: 5,
      default_eta_minutes: 12,
      delivery_partner_payout: 35,
      dark_store_address:
        'QuickKart Dark Store #14, Koramangala 4th Block, Bengaluru 560034',
      store_name: 'QuickKart',
      store_tagline: 'Groceries delivered in 10 minutes',
      support_email: 'support@quickkart.in',
      support_phone: '+91 80-4567-8900',
    };
  }
}

module.exports = {
  slugify,
  generateOrderNumber,
  computeDiscountPercent,
  toCsv,
  formatINR,
  getStoreSettingsMap,
};
