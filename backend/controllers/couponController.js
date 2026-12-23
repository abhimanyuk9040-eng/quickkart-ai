const { pool } = require('../config/db');
const { asyncHandler } = require('../middleware/errorHandler');

const getPublicCoupons = asyncHandler(async (req, res) => {
  const [rows] = await pool.query(
    `SELECT id, code, title, description, discount_percent, min_order_amount, max_discount_amount, expires_at
     FROM coupons
     WHERE is_active = 1 AND expires_at > NOW()
     ORDER BY discount_percent DESC`
  );
  res.json({ success: true, coupons: rows });
});

const getAllCoupons = asyncHandler(async (req, res) => {
  const [rows] = await pool.query('SELECT * FROM coupons ORDER BY created_at DESC');
  res.json({ success: true, coupons: rows });
});

const createCoupon = asyncHandler(async (req, res) => {
  const {
    code,
    title,
    description,
    discount_percent,
    min_order_amount = 0,
    max_discount_amount = 0,
    usage_limit = null,
    expires_at,
    is_active = true,
  } = req.body;

  const cleanCode = String(code).trim().toUpperCase();
  const [result] = await pool.query(
    `INSERT INTO coupons
      (code, title, description, discount_percent, min_order_amount, max_discount_amount, usage_limit, expires_at, is_active)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      cleanCode,
      String(title || `${discount_percent}% Off`).trim(),
      description || null,
      Number(discount_percent),
      Number(min_order_amount) || 0,
      Number(max_discount_amount) || 0,
      usage_limit ? Number(usage_limit) : null,
      expires_at,
      is_active ? 1 : 0,
    ]
  );

  const [rows] = await pool.query('SELECT * FROM coupons WHERE id = ?', [result.insertId]);
  res.status(201).json({ success: true, message: 'Coupon created.', coupon: rows[0] });
});

const updateCoupon = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const [existing] = await pool.query('SELECT * FROM coupons WHERE id = ? LIMIT 1', [id]);
  if (!existing.length) {
    return res.status(404).json({ success: false, message: 'Coupon not found.' });
  }
  const c = existing[0];
  await pool.query(
    `UPDATE coupons
     SET code = ?, title = ?, description = ?, discount_percent = ?, min_order_amount = ?,
         max_discount_amount = ?, usage_limit = ?, expires_at = ?, is_active = ?
     WHERE id = ?`,
    [
      req.body.code ? String(req.body.code).trim().toUpperCase() : c.code,
      req.body.title !== undefined ? req.body.title : c.title,
      req.body.description !== undefined ? req.body.description : c.description,
      req.body.discount_percent !== undefined ? Number(req.body.discount_percent) : c.discount_percent,
      req.body.min_order_amount !== undefined ? Number(req.body.min_order_amount) : c.min_order_amount,
      req.body.max_discount_amount !== undefined ? Number(req.body.max_discount_amount) : c.max_discount_amount,
      req.body.usage_limit !== undefined ? (req.body.usage_limit ? Number(req.body.usage_limit) : null) : c.usage_limit,
      req.body.expires_at !== undefined ? req.body.expires_at : c.expires_at,
      req.body.is_active !== undefined ? (req.body.is_active ? 1 : 0) : c.is_active,
      id,
    ]
  );
  const [rows] = await pool.query('SELECT * FROM coupons WHERE id = ?', [id]);
  res.json({ success: true, message: 'Coupon updated.', coupon: rows[0] });
});

const deleteCoupon = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const [result] = await pool.query('DELETE FROM coupons WHERE id = ?', [id]);
  if (result.affectedRows === 0) {
    return res.status(404).json({ success: false, message: 'Coupon not found.' });
  }
  res.json({ success: true, message: 'Coupon deleted.' });
});

module.exports = { getPublicCoupons, getAllCoupons, createCoupon, updateCoupon, deleteCoupon };
