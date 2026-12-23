const crypto = require('crypto');
const { pool } = require('../config/db');
const env = require('../config/env');
const { razorpayInstance, isRazorpayConfigured } = require('../config/razorpay');
const { asyncHandler } = require('../middleware/errorHandler');
const { emitOrderUpdate } = require('../services/socketService');
const { hydrateOrder } = require('./orderController');

const createPayment = asyncHandler(async (req, res) => {
  const { order_id } = req.body;
  const [orders] = await pool.query('SELECT * FROM orders WHERE id = ? LIMIT 1', [order_id]);
  if (!orders.length) {
    return res.status(404).json({ success: false, message: 'Order not found.' });
  }
  const order = orders[0];
  if (order.user_id !== req.user.id && req.user.role !== 'admin') {
    return res.status(403).json({ success: false, message: 'Access denied.' });
  }

  const amountPaise = Math.round(Number(order.total_amount) * 100);

  if (isRazorpayConfigured) {
    const rzpOrder = await razorpayInstance.orders.create({
      amount: amountPaise,
      currency: 'INR',
      receipt: order.order_number,
      notes: { order_id: String(order.id), user_id: String(req.user.id) },
    });

    await pool.query(
      `UPDATE payments SET razorpay_order_id = ?, amount = ?, status = 'pending' WHERE order_id = ?`,
      [rzpOrder.id, order.total_amount, order.id]
    );

    return res.json({
      success: true,
      mode: 'razorpay_live_test',
      keyId: env.RAZORPAY_KEY_ID,
      razorpayOrder: rzpOrder,
      orderId: order.id,
      orderNumber: order.order_number,
      amount: order.total_amount,
    });
  }

  // Test-mode sandbox payload when RAZORPAY_KEY_ID/SECRET are not configured in .env
  const simulatedOrderId = `order_test_${crypto.randomBytes(6).toString('hex')}`;
  await pool.query(
    `UPDATE payments SET razorpay_order_id = ?, status = 'pending' WHERE order_id = ?`,
    [simulatedOrderId, order.id]
  );

  res.json({
    success: true,
    mode: 'test_simulation',
    keyId: 'rzp_test_quickkart_sandbox',
    razorpayOrder: {
      id: simulatedOrderId,
      amount: amountPaise,
      currency: 'INR',
      receipt: order.order_number,
    },
    orderId: order.id,
    orderNumber: order.order_number,
    amount: order.total_amount,
    message: 'Razorpay keys not configured in .env — running in local test mode.',
  });
});

const verifyPayment = asyncHandler(async (req, res) => {
  const { order_id, razorpay_order_id, razorpay_payment_id, razorpay_signature, upi_id, method } =
    req.body;

  const [orders] = await pool.query('SELECT * FROM orders WHERE id = ? LIMIT 1', [order_id]);
  if (!orders.length) {
    return res.status(404).json({ success: false, message: 'Order not found.' });
  }
  const order = orders[0];
  if (order.user_id !== req.user.id && req.user.role !== 'admin') {
    return res.status(403).json({ success: false, message: 'Access denied.' });
  }

  if (method === 'razorpay' && isRazorpayConfigured) {
    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return res.status(400).json({ success: false, message: 'Incomplete payment verification data.' });
    }
    const generated = crypto
      .createHmac('sha256', env.RAZORPAY_KEY_SECRET)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest('hex');

    if (generated !== razorpay_signature) {
      await pool.query(`UPDATE payments SET status = 'failed' WHERE order_id = ?`, [order_id]);
      await pool.query(`UPDATE orders SET payment_status = 'failed' WHERE id = ?`, [order_id]);
      return res.status(400).json({ success: false, message: 'Payment signature verification failed.' });
    }
  }

  const paymentId = razorpay_payment_id || `pay_test_${crypto.randomBytes(6).toString('hex')}`;
  await pool.query(
    `UPDATE payments
     SET status = 'paid',
         razorpay_order_id = COALESCE(?, razorpay_order_id),
         razorpay_payment_id = ?,
         razorpay_signature = COALESCE(?, razorpay_signature),
         upi_id = COALESCE(?, upi_id),
         paid_at = NOW()
     WHERE order_id = ?`,
    [razorpay_order_id || null, paymentId, razorpay_signature || null, upi_id || null, order_id]
  );

  await pool.query(
    `UPDATE orders SET payment_status = 'paid', status = CASE WHEN status = 'order_placed' THEN 'order_confirmed' ELSE status END, confirmed_at = COALESCE(confirmed_at, NOW()) WHERE id = ?`,
    [order_id]
  );

  const hydrated = await hydrateOrder(order_id);
  emitOrderUpdate(hydrated);

  res.json({
    success: true,
    message: 'Payment verified successfully.',
    order: hydrated,
  });
});

const getAdminPayments = asyncHandler(async (req, res) => {
  const { status, method } = req.query;
  const conditions = [];
  const params = [];

  if (status && status !== 'all') {
    conditions.push('pay.status = ?');
    params.push(status);
  }
  if (method && method !== 'all') {
    conditions.push('pay.payment_method = ?');
    params.push(method);
  }
  const whereSql = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';

  const [payments] = await pool.query(
    `SELECT pay.*, o.order_number, o.status AS order_status, u.name AS customer_name, u.email AS customer_email
     FROM payments pay
     INNER JOIN orders o ON o.id = pay.order_id
     INNER JOIN users u ON u.id = pay.user_id
     ${whereSql}
     ORDER BY pay.created_at DESC
     LIMIT 200`,
    params
  );

  const [[summary]] = await pool.query(
    `SELECT
       COALESCE(SUM(CASE WHEN status = 'paid' THEN amount ELSE 0 END), 0) AS total_collected,
       COALESCE(SUM(CASE WHEN status = 'pending' THEN amount ELSE 0 END), 0) AS total_pending,
       COALESCE(SUM(CASE WHEN status = 'refunded' THEN amount ELSE 0 END), 0) AS total_refunded,
       COUNT(*) AS total_transactions
     FROM payments`
  );

  res.json({ success: true, payments, summary });
});

module.exports = { createPayment, verifyPayment, getAdminPayments };
