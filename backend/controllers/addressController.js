const { pool } = require('../config/db');
const { asyncHandler } = require('../middleware/errorHandler');

const getAddresses = asyncHandler(async (req, res) => {
  const [rows] = await pool.query(
    'SELECT * FROM addresses WHERE user_id = ? ORDER BY is_default DESC, updated_at DESC',
    [req.user.id]
  );
  res.json({ success: true, addresses: rows });
});

const createAddress = asyncHandler(async (req, res) => {
  const {
    label = 'Home',
    recipient_name,
    phone,
    address_line1,
    address_line2,
    landmark,
    city,
    state,
    pincode,
    latitude,
    longitude,
    is_default = false,
  } = req.body;

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const [[{ cnt }]] = await conn.query(
      'SELECT COUNT(*) AS cnt FROM addresses WHERE user_id = ?',
      [req.user.id]
    );
    const makeDefault = Boolean(is_default) || cnt === 0;

    if (makeDefault) {
      await conn.query('UPDATE addresses SET is_default = 0 WHERE user_id = ?', [req.user.id]);
    }

    const [result] = await conn.query(
      `INSERT INTO addresses
        (user_id, label, recipient_name, phone, address_line1, address_line2, landmark, city, state, pincode, latitude, longitude, is_default)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        req.user.id,
        String(label).trim(),
        String(recipient_name).trim(),
        String(phone).trim(),
        String(address_line1).trim(),
        address_line2 || null,
        landmark || null,
        String(city).trim(),
        String(state).trim(),
        String(pincode).trim(),
        latitude !== undefined && latitude !== '' ? Number(latitude) : null,
        longitude !== undefined && longitude !== '' ? Number(longitude) : null,
        makeDefault ? 1 : 0,
      ]
    );
    await conn.commit();

    const [rows] = await pool.query('SELECT * FROM addresses WHERE id = ?', [result.insertId]);
    res.status(201).json({ success: true, message: 'Address saved.', address: rows[0] });
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
});

const updateAddress = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const [existing] = await pool.query(
    'SELECT * FROM addresses WHERE id = ? AND user_id = ? LIMIT 1',
    [id, req.user.id]
  );
  if (!existing.length) {
    return res.status(404).json({ success: false, message: 'Address not found.' });
  }
  const current = existing[0];

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    if (req.body.is_default) {
      await conn.query('UPDATE addresses SET is_default = 0 WHERE user_id = ?', [req.user.id]);
    }
    await conn.query(
      `UPDATE addresses
       SET label = ?, recipient_name = ?, phone = ?, address_line1 = ?, address_line2 = ?,
           landmark = ?, city = ?, state = ?, pincode = ?, latitude = ?, longitude = ?, is_default = ?
       WHERE id = ? AND user_id = ?`,
      [
        req.body.label || current.label,
        req.body.recipient_name || current.recipient_name,
        req.body.phone || current.phone,
        req.body.address_line1 || current.address_line1,
        req.body.address_line2 !== undefined ? req.body.address_line2 : current.address_line2,
        req.body.landmark !== undefined ? req.body.landmark : current.landmark,
        req.body.city || current.city,
        req.body.state || current.state,
        req.body.pincode || current.pincode,
        req.body.latitude !== undefined ? req.body.latitude : current.latitude,
        req.body.longitude !== undefined ? req.body.longitude : current.longitude,
        req.body.is_default !== undefined ? (req.body.is_default ? 1 : 0) : current.is_default,
        id,
        req.user.id,
      ]
    );
    await conn.commit();
    const [rows] = await pool.query('SELECT * FROM addresses WHERE id = ?', [id]);
    res.json({ success: true, message: 'Address updated.', address: rows[0] });
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
});

const deleteAddress = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const [result] = await pool.query('DELETE FROM addresses WHERE id = ? AND user_id = ?', [
    id,
    req.user.id,
  ]);
  if (result.affectedRows === 0) {
    return res.status(404).json({ success: false, message: 'Address not found.' });
  }
  res.json({ success: true, message: 'Address deleted.' });
});

module.exports = { getAddresses, createAddress, updateAddress, deleteAddress };
