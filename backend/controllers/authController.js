const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { pool } = require('../config/db');
const env = require('../config/env');
const { asyncHandler } = require('../middleware/errorHandler');

function signToken(user) {
  return jwt.sign(
    { id: user.id, role: user.role, email: user.email },
    env.JWT_SECRET,
    { expiresIn: env.JWT_EXPIRES_IN }
  );
}

function sanitizeUser(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    role: user.role,
    avatar_url: user.avatar_url,
    is_active: Boolean(user.is_active),
    created_at: user.created_at,
  };
}

const register = asyncHandler(async (req, res) => {
  const { name, email, phone, password } = req.body;
  const normalizedEmail = String(email).trim().toLowerCase();

  const [existing] = await pool.query('SELECT id FROM users WHERE email = ? LIMIT 1', [
    normalizedEmail,
  ]);
  if (existing.length) {
    return res.status(409).json({
      success: false,
      message: 'An account with this email already exists.',
    });
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const [result] = await pool.query(
    `INSERT INTO users (name, email, phone, password_hash, role, is_active)
     VALUES (?, ?, ?, ?, 'customer', 1)`,
    [String(name).trim(), normalizedEmail, phone ? String(phone).trim() : null, passwordHash]
  );

  const userId = result.insertId;
  await pool.query('INSERT IGNORE INTO carts (user_id) VALUES (?)', [userId]);
  await pool.query('INSERT IGNORE INTO wishlists (user_id) VALUES (?)', [userId]);

  const [rows] = await pool.query(
    'SELECT id, name, email, phone, role, avatar_url, is_active, created_at FROM users WHERE id = ?',
    [userId]
  );
  const user = sanitizeUser(rows[0]);
  const token = signToken(user);

  res.status(201).json({
    success: true,
    message: 'Account created successfully! Welcome to QuickKart.',
    token,
    user,
  });
});

const login = asyncHandler(async (req, res) => {
  const { email, password, role } = req.body;
  const normalizedEmail = String(email).trim().toLowerCase();

  const [rows] = await pool.query(
    'SELECT id, name, email, phone, password_hash, role, avatar_url, is_active, created_at FROM users WHERE email = ? LIMIT 1',
    [normalizedEmail]
  );

  if (!rows.length) {
    return res.status(401).json({ success: false, message: 'Invalid email or password.' });
  }

  const record = rows[0];
  if (!record.is_active) {
    return res.status(403).json({
      success: false,
      message: 'Your account has been deactivated. Please contact support.',
    });
  }

  if (role && record.role !== role) {
    return res.status(403).json({
      success: false,
      message: `This account is not registered as a ${role.replace('_', ' ')}.`,
    });
  }

  const isMatch = await bcrypt.compare(password, record.password_hash);
  if (!isMatch) {
    return res.status(401).json({ success: false, message: 'Invalid email or password.' });
  }

  await pool.query('UPDATE users SET last_login_at = NOW() WHERE id = ?', [record.id]);

  let partnerProfile = null;
  if (record.role === 'delivery_partner') {
    const [pRows] = await pool.query(
      'SELECT id, vehicle_type, vehicle_number, license_number, is_online, rating, total_deliveries, total_earnings FROM delivery_partners WHERE user_id = ? LIMIT 1',
      [record.id]
    );
    partnerProfile = pRows[0] || null;
  }

  const user = { ...sanitizeUser(record), partnerProfile };
  const token = signToken(user);

  res.json({
    success: true,
    message: `Welcome back, ${user.name}!`,
    token,
    user,
  });
});

const logout = asyncHandler(async (req, res) => {
  res.json({ success: true, message: 'Logged out successfully.' });
});

const getMe = asyncHandler(async (req, res) => {
  const [rows] = await pool.query(
    'SELECT id, name, email, phone, role, avatar_url, is_active, created_at FROM users WHERE id = ? LIMIT 1',
    [req.user.id]
  );
  if (!rows.length) {
    return res.status(404).json({ success: false, message: 'User not found.' });
  }
  const user = sanitizeUser(rows[0]);
  if (user.role === 'delivery_partner') {
    const [pRows] = await pool.query(
      'SELECT id, vehicle_type, vehicle_number, license_number, is_online, rating, total_deliveries, total_earnings FROM delivery_partners WHERE user_id = ? LIMIT 1',
      [user.id]
    );
    user.partnerProfile = pRows[0] || null;
  }
  res.json({ success: true, user });
});

const updateProfile = asyncHandler(async (req, res) => {
  const { name, phone } = req.body;
  await pool.query('UPDATE users SET name = ?, phone = ? WHERE id = ?', [
    String(name).trim(),
    phone ? String(phone).trim() : null,
    req.user.id,
  ]);

  const [rows] = await pool.query(
    'SELECT id, name, email, phone, role, avatar_url, is_active, created_at FROM users WHERE id = ?',
    [req.user.id]
  );
  res.json({
    success: true,
    message: 'Profile updated successfully.',
    user: sanitizeUser(rows[0]),
  });
});

const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  const [rows] = await pool.query('SELECT password_hash FROM users WHERE id = ? LIMIT 1', [
    req.user.id,
  ]);
  if (!rows.length) {
    return res.status(404).json({ success: false, message: 'User not found.' });
  }

  const isMatch = await bcrypt.compare(currentPassword, rows[0].password_hash);
  if (!isMatch) {
    return res.status(400).json({ success: false, message: 'Current password is incorrect.' });
  }

  const newHash = await bcrypt.hash(newPassword, 10);
  await pool.query('UPDATE users SET password_hash = ? WHERE id = ?', [newHash, req.user.id]);

  res.json({ success: true, message: 'Password changed successfully.' });
});

module.exports = { register, login, logout, getMe, updateProfile, changePassword };
