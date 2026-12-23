const { pool } = require('../config/db');
const { asyncHandler } = require('../middleware/errorHandler');
const { generateOrderNumber, getStoreSettingsMap } = require('../utils/helpers');
const { emitOrderUpdate, emitNewOrder } = require('../services/socketService');

const ORDER_STATUSES = [
  'order_placed',
  'order_confirmed',
  'preparing_order',
  'packed',
  'out_for_delivery',
  'delivered',
  'cancelled',
];

async function hydrateOrder(orderId) {
  const [orders] = await pool.query(
    `SELECT o.*,
            u.name AS customer_name, u.email AS customer_email, u.phone AS customer_phone,
            dp.vehicle_type, dp.vehicle_number, dp.rating AS partner_rating,
            pu.name AS partner_name, pu.phone AS partner_phone
     FROM orders o
     INNER JOIN users u ON u.id = o.user_id
     LEFT JOIN delivery_partners dp ON dp.id = o.delivery_partner_id
     LEFT JOIN users pu ON pu.id = dp.user_id
     WHERE o.id = ?
     LIMIT 1`,
    [orderId]
  );
  if (!orders.length) return null;
  const order = orders[0];

  if (typeof order.shipping_address_snapshot === 'string') {
    try {
      order.shipping_address_snapshot = JSON.parse(order.shipping_address_snapshot);
    } catch {}
  }

  const [items] = await pool.query('SELECT * FROM order_items WHERE order_id = ?', [orderId]);
  const [payments] = await pool.query(
    'SELECT * FROM payments WHERE order_id = ? ORDER BY id DESC LIMIT 1',
    [orderId]
  );
  const [assignments] = await pool.query(
    `SELECT da.*, pu.name AS partner_name, pu.phone AS partner_phone
     FROM delivery_assignments da
     INNER JOIN delivery_partners dp ON dp.id = da.delivery_partner_id
     INNER JOIN users pu ON pu.id = dp.user_id
     WHERE da.order_id = ?
     ORDER BY da.id DESC
     LIMIT 1`,
    [orderId]
  );

  return {
    ...order,
    items,
    payment: payments[0] || null,
    delivery_assignment: assignments[0] || null,
  };
}

const createOrder = asyncHandler(async (req, res) => {
  const {
    address_id,
    delivery_instructions = '',
    payment_method = 'cod',
    upi_id = null,
    coupon_code = null,
  } = req.body;

  if (!['cod', 'upi', 'razorpay'].includes(payment_method)) {
    return res.status(400).json({ success: false, message: 'Invalid payment method.' });
  }

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    const [addrRows] = await conn.query(
      'SELECT * FROM addresses WHERE id = ? AND user_id = ? LIMIT 1',
      [address_id, req.user.id]
    );
    if (!addrRows.length) {
      await conn.rollback();
      return res.status(400).json({ success: false, message: 'Please select a valid delivery address.' });
    }
    const address = addrRows[0];

    const [carts] = await conn.query('SELECT * FROM carts WHERE user_id = ? LIMIT 1', [req.user.id]);
    if (!carts.length) {
      await conn.rollback();
      return res.status(400).json({ success: false, message: 'Your cart is empty.' });
    }
    const cart = carts[0];

    const [cartItems] = await conn.query(
      `SELECT ci.product_id, ci.quantity, p.name, p.brand, p.unit, p.image_url,
              p.original_price, p.price, p.stock_quantity, p.is_active
       FROM cart_items ci
       INNER JOIN products p ON p.id = ci.product_id
       WHERE ci.cart_id = ?
       FOR UPDATE`,
      [cart.id]
    );

    if (!cartItems.length) {
      await conn.rollback();
      return res.status(400).json({ success: false, message: 'Your cart is empty.' });
    }

    let mrpTotal = 0;
    let subtotal = 0;

    for (const item of cartItems) {
      if (!item.is_active) {
        await conn.rollback();
        return res.status(400).json({ success: false, message: `${item.name} is no longer available.` });
      }
      if (item.stock_quantity < item.quantity) {
        await conn.rollback();
        return res.status(400).json({
          success: false,
          message: `Insufficient stock for ${item.name}. Available: ${item.stock_quantity}.`,
        });
      }
      mrpTotal += Number(item.original_price) * item.quantity;
      subtotal += Number(item.price) * item.quantity;
    }

    subtotal = Math.round(subtotal * 100) / 100;
    const productDiscount = Math.max(0, Math.round((mrpTotal - subtotal) * 100) / 100);

    const activeCouponCode = (coupon_code || cart.coupon_code || '').trim().toUpperCase();
    let couponId = null;
    let appliedCode = null;
    let couponDiscount = 0;

    if (activeCouponCode) {
      const [cRows] = await conn.query(
        'SELECT * FROM coupons WHERE code = ? AND is_active = 1 AND expires_at > NOW() LIMIT 1 FOR UPDATE',
        [activeCouponCode]
      );
      if (cRows.length) {
        const c = cRows[0];
        if (subtotal >= Number(c.min_order_amount) && (!c.usage_limit || c.used_count < c.usage_limit)) {
          couponId = c.id;
          appliedCode = c.code;
          const raw = (subtotal * Number(c.discount_percent)) / 100;
          couponDiscount = Math.round(Math.min(raw, Number(c.max_discount_amount) || raw) * 100) / 100;
        }
      }
    }

    const settings = await getStoreSettingsMap(conn);
    const deliveryFee = subtotal >= settings.free_delivery_threshold ? 0 : settings.delivery_fee;
    const handlingFee = settings.handling_fee;
    const totalAmount = Math.max(
      0,
      Math.round((subtotal - couponDiscount + deliveryFee + handlingFee) * 100) / 100
    );

    const orderNumber = generateOrderNumber();
    const initialPaymentStatus = payment_method === 'upi' ? 'paid' : 'pending';
    const addressSnapshot = {
      label: address.label,
      recipient_name: address.recipient_name,
      phone: address.phone,
      address_line1: address.address_line1,
      address_line2: address.address_line2,
      landmark: address.landmark,
      city: address.city,
      state: address.state,
      pincode: address.pincode,
      latitude: address.latitude,
      longitude: address.longitude,
    };

    const [orderRes] = await conn.query(
      `INSERT INTO orders
        (order_number, user_id, address_id, shipping_address_snapshot, delivery_instructions,
         subtotal, product_discount, coupon_id, coupon_code, coupon_discount,
         delivery_fee, handling_fee, total_amount, payment_method, payment_status,
         status, estimated_delivery_minutes)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'order_placed', ?)`,
      [
        orderNumber,
        req.user.id,
        address.id,
        JSON.stringify(addressSnapshot),
        delivery_instructions || null,
        subtotal,
        productDiscount,
        couponId,
        appliedCode,
        couponDiscount,
        deliveryFee,
        handlingFee,
        totalAmount,
        payment_method,
        initialPaymentStatus,
        settings.default_eta_minutes,
      ]
    );
    const orderId = orderRes.insertId;

    for (const item of cartItems) {
      const lineTotal = Math.round(Number(item.price) * item.quantity * 100) / 100;
      await conn.query(
        `INSERT INTO order_items
          (order_id, product_id, product_name, product_brand, product_unit, product_image,
           original_price, unit_price, quantity, total_price)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          orderId,
          item.product_id,
          item.name,
          item.brand,
          item.unit,
          item.image_url,
          item.original_price,
          item.price,
          item.quantity,
          lineTotal,
        ]
      );

      const newStock = item.stock_quantity - item.quantity;
      await conn.query('UPDATE products SET stock_quantity = ? WHERE id = ?', [
        newStock,
        item.product_id,
      ]);
      await conn.query(
        `INSERT INTO inventory_logs
          (product_id, change_quantity, previous_stock, new_stock, reason, reference_id, note, performed_by)
         VALUES (?, ?, ?, ?, 'order_placed', ?, ?, ?)`,
        [
          item.product_id,
          -item.quantity,
          item.stock_quantity,
          newStock,
          orderId,
          `Order ${orderNumber}`,
          req.user.id,
        ]
      );
    }

    if (couponId) {
      await conn.query('UPDATE coupons SET used_count = used_count + 1 WHERE id = ?', [couponId]);
      await conn.query(
        'INSERT INTO coupon_usage (coupon_id, user_id, order_id, discount_amount) VALUES (?, ?, ?, ?)',
        [couponId, req.user.id, orderId, couponDiscount]
      );
    }

    await conn.query(
      `INSERT INTO payments
        (order_id, user_id, payment_method, amount, currency, status, upi_id, transaction_ref, paid_at)
       VALUES (?, ?, ?, ?, 'INR', ?, ?, ?, ?)`,
      [
        orderId,
        req.user.id,
        payment_method,
        totalAmount,
        initialPaymentStatus,
        payment_method === 'upi' ? upi_id || 'customer@upi' : null,
        `${payment_method.toUpperCase()}-${orderNumber}`,
        initialPaymentStatus === 'paid' ? new Date() : null,
      ]
    );

    await conn.query('DELETE FROM cart_items WHERE cart_id = ?', [cart.id]);
    await conn.query('UPDATE carts SET coupon_code = NULL WHERE id = ?', [cart.id]);

    await conn.commit();

    const hydrated = await hydrateOrder(orderId);
    emitNewOrder(hydrated);
    emitOrderUpdate(hydrated);

    res.status(201).json({
      success: true,
      message: 'Order placed successfully!',
      order: hydrated,
    });
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
});

const getOrders = asyncHandler(async (req, res) => {
  const { status, search, page = 1, limit = 30 } = req.query;
  const conditions = [];
  const params = [];

  if (req.user.role === 'customer') {
    conditions.push('o.user_id = ?');
    params.push(req.user.id);
  }

  if (status && status !== 'all') {
    conditions.push('o.status = ?');
    params.push(status);
  }

  if (search && String(search).trim()) {
    const q = `%${String(search).trim()}%`;
    conditions.push('(o.order_number LIKE ? OR u.name LIKE ? OR u.email LIKE ?)');
    params.push(q, q, q);
  }

  const whereSql = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
  const limitNum = Math.min(100, Math.max(1, Number(limit) || 30));
  const offset = (Math.max(1, Number(page) || 1) - 1) * limitNum;

  const [rows] = await pool.query(
    `SELECT o.*,
            u.name AS customer_name, u.email AS customer_email, u.phone AS customer_phone,
            pu.name AS partner_name, pu.phone AS partner_phone,
            (SELECT COUNT(*) FROM order_items oi WHERE oi.order_id = o.id) AS item_count
     FROM orders o
     INNER JOIN users u ON u.id = o.user_id
     LEFT JOIN delivery_partners dp ON dp.id = o.delivery_partner_id
     LEFT JOIN users pu ON pu.id = dp.user_id
     ${whereSql}
     ORDER BY o.created_at DESC
     LIMIT ? OFFSET ?`,
    [...params, limitNum, offset]
  );

  const [[{ total }]] = await pool.query(
    `SELECT COUNT(*) AS total FROM orders o INNER JOIN users u ON u.id = o.user_id ${whereSql}`,
    params
  );

  const formatted = rows.map((row) => ({
    ...row,
    shipping_address_snapshot:
      typeof row.shipping_address_snapshot === 'string'
        ? JSON.parse(row.shipping_address_snapshot)
        : row.shipping_address_snapshot,
  }));

  res.json({
    success: true,
    orders: formatted,
    pagination: { total, page: Number(page) || 1, limit: limitNum },
  });
});

const getOrderById = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const order = await hydrateOrder(id);
  if (!order) {
    return res.status(404).json({ success: false, message: 'Order not found.' });
  }
  if (req.user.role === 'customer' && order.user_id !== req.user.id) {
    return res.status(403).json({ success: false, message: 'Access denied.' });
  }
  res.json({ success: true, order });
});

const updateOrderStatus = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { status, cancel_reason } = req.body;

  if (!ORDER_STATUSES.includes(status)) {
    return res.status(400).json({ success: false, message: 'Invalid order status.' });
  }

  const [existingRows] = await pool.query('SELECT * FROM orders WHERE id = ? LIMIT 1', [id]);
  if (!existingRows.length) {
    return res.status(404).json({ success: false, message: 'Order not found.' });
  }
  const existing = existingRows[0];

  if (req.user.role === 'customer') {
    if (existing.user_id !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Access denied.' });
    }
    if (status !== 'cancelled') {
      return res.status(403).json({ success: false, message: 'Customers can only cancel eligible orders.' });
    }
    if (['out_for_delivery', 'delivered', 'cancelled'].includes(existing.status)) {
      return res.status(400).json({
        success: false,
        message: 'Order can no longer be cancelled at this stage.',
      });
    }
  }

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    const timestampColMap = {
      order_confirmed: 'confirmed_at',
      packed: 'packed_at',
      out_for_delivery: 'out_for_delivery_at',
      delivered: 'delivered_at',
      cancelled: 'cancelled_at',
    };
    const tsCol = timestampColMap[status];

    await conn.query(
      `UPDATE orders
       SET status = ?,
           cancel_reason = COALESCE(?, cancel_reason)
           ${tsCol ? `, ${tsCol} = NOW()` : ''}
           ${status === 'delivered' ? `, payment_status = 'paid'` : ''}
       WHERE id = ?`,
      [status, cancel_reason || null, id]
    );

    if (status === 'delivered') {
      await conn.query(
        `UPDATE payments SET status = 'paid', paid_at = COALESCE(paid_at, NOW()) WHERE order_id = ?`,
        [id]
      );
    }

    if (status === 'cancelled' && existing.status !== 'cancelled') {
      const [items] = await conn.query('SELECT * FROM order_items WHERE order_id = ?', [id]);
      for (const item of items) {
        if (!item.product_id) continue;
        const [pRows] = await conn.query(
          'SELECT stock_quantity FROM products WHERE id = ? LIMIT 1 FOR UPDATE',
          [item.product_id]
        );
        if (!pRows.length) continue;
        const prev = pRows[0].stock_quantity;
        const nextStock = prev + item.quantity;
        await conn.query('UPDATE products SET stock_quantity = ? WHERE id = ?', [
          nextStock,
          item.product_id,
        ]);
        await conn.query(
          `INSERT INTO inventory_logs
            (product_id, change_quantity, previous_stock, new_stock, reason, reference_id, note, performed_by)
           VALUES (?, ?, ?, ?, 'order_cancelled', ?, ?, ?)`,
          [
            item.product_id,
            item.quantity,
            prev,
            nextStock,
            id,
            `Restored from cancelled order ${existing.order_number}`,
            req.user.id,
          ]
        );
      }
      if (existing.payment_status === 'paid') {
        await conn.query(`UPDATE orders SET payment_status = 'refunded' WHERE id = ?`, [id]);
        await conn.query(`UPDATE payments SET status = 'refunded' WHERE order_id = ?`, [id]);
      }
    }

    await conn.commit();
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }

  const hydrated = await hydrateOrder(id);
  emitOrderUpdate(hydrated);

  res.json({
    success: true,
    message: `Order status updated to ${status.replace(/_/g, ' ')}.`,
    order: hydrated,
  });
});

const assignDeliveryPartner = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { delivery_partner_id } = req.body;

  const [orders] = await pool.query('SELECT * FROM orders WHERE id = ? LIMIT 1', [id]);
  if (!orders.length) {
    return res.status(404).json({ success: false, message: 'Order not found.' });
  }
  const [partners] = await pool.query('SELECT * FROM delivery_partners WHERE id = ? LIMIT 1', [
    delivery_partner_id,
  ]);
  if (!partners.length) {
    return res.status(404).json({ success: false, message: 'Delivery partner not found.' });
  }

  const settings = await getStoreSettingsMap(pool);
  await pool.query('UPDATE orders SET delivery_partner_id = ? WHERE id = ?', [
    delivery_partner_id,
    id,
  ]);

  await pool.query(
    `INSERT INTO delivery_assignments (order_id, delivery_partner_id, status, pickup_location, delivery_earning)
     VALUES (?, ?, 'assigned', ?, ?)`,
    [id, delivery_partner_id, settings.dark_store_address, settings.delivery_partner_payout]
  );

  const hydrated = await hydrateOrder(id);
  emitOrderUpdate(hydrated);

  res.json({
    success: true,
    message: 'Delivery partner assigned successfully.',
    order: hydrated,
  });
});

module.exports = {
  createOrder,
  getOrders,
  getOrderById,
  updateOrderStatus,
  assignDeliveryPartner,
  hydrateOrder,
};
