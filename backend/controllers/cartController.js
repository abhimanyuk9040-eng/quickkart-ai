const { pool } = require('../config/db');
const { asyncHandler } = require('../middleware/errorHandler');
const { getStoreSettingsMap } = require('../utils/helpers');

async function getOrCreateCart(userId) {
  let [carts] = await pool.query('SELECT * FROM carts WHERE user_id = ? LIMIT 1', [userId]);
  if (!carts.length) {
    const [result] = await pool.query('INSERT INTO carts (user_id) VALUES (?)', [userId]);
    carts = [{ id: result.insertId, user_id: userId, coupon_code: null }];
  }
  return carts[0];
}

async function computeCartSummary(userId) {
  const cart = await getOrCreateCart(userId);
  const settings = await getStoreSettingsMap(pool);

  const [items] = await pool.query(
    `SELECT ci.id, ci.product_id, ci.quantity,
            p.name, p.brand, p.unit, p.original_price, p.price, p.discount_percent,
            p.stock_quantity, p.image_url, p.is_active, c.name AS category_name
     FROM cart_items ci
     INNER JOIN products p ON p.id = ci.product_id
     INNER JOIN categories c ON c.id = p.category_id
     WHERE ci.cart_id = ?
     ORDER BY ci.created_at DESC`,
    [cart.id]
  );

  let mrpTotal = 0;
  let subtotal = 0;
  let itemCount = 0;

  for (const item of items) {
    const qty = Number(item.quantity);
    mrpTotal += Number(item.original_price) * qty;
    subtotal += Number(item.price) * qty;
    itemCount += qty;
  }

  mrpTotal = Math.round(mrpTotal * 100) / 100;
  subtotal = Math.round(subtotal * 100) / 100;
  const productDiscount = Math.max(0, Math.round((mrpTotal - subtotal) * 100) / 100);

  let coupon = null;
  let couponDiscount = 0;
  let couponError = null;

  if (cart.coupon_code && subtotal > 0) {
    const [cRows] = await pool.query(
      'SELECT * FROM coupons WHERE code = ? AND is_active = 1 AND expires_at > NOW() LIMIT 1',
      [cart.coupon_code]
    );
    if (!cRows.length) {
      couponError = 'Applied coupon is no longer valid or expired.';
      await pool.query('UPDATE carts SET coupon_code = NULL WHERE id = ?', [cart.id]);
    } else {
      const c = cRows[0];
      if (subtotal < Number(c.min_order_amount)) {
        couponError = `Add ₹${(Number(c.min_order_amount) - subtotal).toFixed(0)} more to keep ${c.code}.`;
        await pool.query('UPDATE carts SET coupon_code = NULL WHERE id = ?', [cart.id]);
      } else if (c.usage_limit && c.used_count >= c.usage_limit) {
        couponError = 'This coupon has reached its usage limit.';
        await pool.query('UPDATE carts SET coupon_code = NULL WHERE id = ?', [cart.id]);
      } else {
        coupon = {
          id: c.id,
          code: c.code,
          title: c.title,
          discount_percent: Number(c.discount_percent),
          min_order_amount: Number(c.min_order_amount),
          max_discount_amount: Number(c.max_discount_amount),
        };
        const rawDiscount = (subtotal * Number(c.discount_percent)) / 100;
        const maxDisc = Number(c.max_discount_amount) || rawDiscount;
        couponDiscount = Math.round(Math.min(rawDiscount, maxDisc) * 100) / 100;
      }
    }
  }

  const deliveryFee =
    subtotal === 0
      ? 0
      : subtotal >= settings.free_delivery_threshold
      ? 0
      : settings.delivery_fee;
  const handlingFee = subtotal === 0 ? 0 : settings.handling_fee;
  const totalAmount = Math.max(
    0,
    Math.round((subtotal - couponDiscount + deliveryFee + handlingFee) * 100) / 100
  );
  const totalSavings = Math.round((productDiscount + couponDiscount + (subtotal >= settings.free_delivery_threshold && subtotal > 0 ? settings.delivery_fee : 0)) * 100) / 100;

  return {
    cartId: cart.id,
    items,
    itemCount,
    mrpTotal,
    subtotal,
    productDiscount,
    coupon,
    couponDiscount,
    couponError,
    deliveryFee,
    freeDeliveryThreshold: settings.free_delivery_threshold,
    amountForFreeDelivery: Math.max(0, Math.round((settings.free_delivery_threshold - subtotal) * 100) / 100),
    handlingFee,
    totalAmount,
    totalSavings,
    etaMinutes: settings.default_eta_minutes,
  };
}

const getCart = asyncHandler(async (req, res) => {
  const summary = await computeCartSummary(req.user.id);
  res.json({ success: true, cart: summary });
});

const addToCart = asyncHandler(async (req, res) => {
  const productId = Number(req.body.product_id || req.body.productId);
  const quantity = Math.max(1, Number(req.body.quantity) || 1);

  const [pRows] = await pool.query(
    'SELECT id, name, stock_quantity, is_active FROM products WHERE id = ? LIMIT 1',
    [productId]
  );
  if (!pRows.length || !pRows[0].is_active) {
    return res.status(404).json({ success: false, message: 'Product not available.' });
  }
  const product = pRows[0];
  if (product.stock_quantity < 1) {
    return res.status(400).json({ success: false, message: 'This product is currently out of stock.' });
  }

  const cart = await getOrCreateCart(req.user.id);
  const [existing] = await pool.query(
    'SELECT id, quantity FROM cart_items WHERE cart_id = ? AND product_id = ? LIMIT 1',
    [cart.id, productId]
  );

  const newQty = existing.length ? existing[0].quantity + quantity : quantity;
  if (newQty > product.stock_quantity) {
    return res.status(400).json({
      success: false,
      message: `Only ${product.stock_quantity} unit(s) available in stock.`,
    });
  }

  if (existing.length) {
    await pool.query('UPDATE cart_items SET quantity = ? WHERE id = ?', [newQty, existing[0].id]);
  } else {
    await pool.query(
      'INSERT INTO cart_items (cart_id, product_id, quantity) VALUES (?, ?, ?)',
      [cart.id, productId, newQty]
    );
  }

  const summary = await computeCartSummary(req.user.id);
  res.json({ success: true, message: `${product.name} added to cart.`, cart: summary });
});

const updateCartItem = asyncHandler(async (req, res) => {
  const productId = Number(req.body.product_id || req.body.productId);
  const quantity = Number(req.body.quantity);

  const cart = await getOrCreateCart(req.user.id);
  if (quantity <= 0) {
    await pool.query('DELETE FROM cart_items WHERE cart_id = ? AND product_id = ?', [
      cart.id,
      productId,
    ]);
    const summary = await computeCartSummary(req.user.id);
    return res.json({ success: true, message: 'Item removed from cart.', cart: summary });
  }

  const [pRows] = await pool.query('SELECT stock_quantity FROM products WHERE id = ? LIMIT 1', [
    productId,
  ]);
  if (!pRows.length) {
    return res.status(404).json({ success: false, message: 'Product not found.' });
  }
  if (quantity > pRows[0].stock_quantity) {
    return res.status(400).json({
      success: false,
      message: `Only ${pRows[0].stock_quantity} unit(s) available in stock.`,
    });
  }

  const [existing] = await pool.query(
    'SELECT id FROM cart_items WHERE cart_id = ? AND product_id = ? LIMIT 1',
    [cart.id, productId]
  );
  if (!existing.length) {
    await pool.query('INSERT INTO cart_items (cart_id, product_id, quantity) VALUES (?, ?, ?)', [
      cart.id,
      productId,
      quantity,
    ]);
  } else {
    await pool.query('UPDATE cart_items SET quantity = ? WHERE id = ?', [quantity, existing[0].id]);
  }

  const summary = await computeCartSummary(req.user.id);
  res.json({ success: true, cart: summary });
});

const removeFromCart = asyncHandler(async (req, res) => {
  const productId = Number(req.body?.product_id || req.body?.productId || req.query.productId || req.params.productId);
  const cart = await getOrCreateCart(req.user.id);
  await pool.query('DELETE FROM cart_items WHERE cart_id = ? AND product_id = ?', [
    cart.id,
    productId,
  ]);
  const summary = await computeCartSummary(req.user.id);
  res.json({ success: true, message: 'Item removed from cart.', cart: summary });
});

const clearCart = asyncHandler(async (req, res) => {
  const cart = await getOrCreateCart(req.user.id);
  await pool.query('DELETE FROM cart_items WHERE cart_id = ?', [cart.id]);
  await pool.query('UPDATE carts SET coupon_code = NULL WHERE id = ?', [cart.id]);
  const summary = await computeCartSummary(req.user.id);
  res.json({ success: true, message: 'Cart cleared.', cart: summary });
});

const applyCouponToCart = asyncHandler(async (req, res) => {
  const code = String(req.body.code || '').trim().toUpperCase();
  const cart = await getOrCreateCart(req.user.id);

  if (!code) {
    await pool.query('UPDATE carts SET coupon_code = NULL WHERE id = ?', [cart.id]);
    const summary = await computeCartSummary(req.user.id);
    return res.json({ success: true, message: 'Coupon removed.', cart: summary });
  }

  const summaryBefore = await computeCartSummary(req.user.id);
  const [cRows] = await pool.query(
    'SELECT * FROM coupons WHERE code = ? AND is_active = 1 AND expires_at > NOW() LIMIT 1',
    [code]
  );

  if (!cRows.length) {
    return res.status(400).json({ success: false, message: 'Invalid or expired coupon code.' });
  }
  const c = cRows[0];
  if (summaryBefore.subtotal < Number(c.min_order_amount)) {
    return res.status(400).json({
      success: false,
      message: `Minimum order amount of ₹${Number(c.min_order_amount).toFixed(0)} required for ${code}.`,
    });
  }
  if (c.usage_limit && c.used_count >= c.usage_limit) {
    return res.status(400).json({ success: false, message: 'This coupon usage limit has been reached.' });
  }

  await pool.query('UPDATE carts SET coupon_code = ? WHERE id = ?', [code, cart.id]);
  const summary = await computeCartSummary(req.user.id);
  res.json({
    success: true,
    message: `Coupon ${code} applied! You save ₹${summary.couponDiscount.toFixed(0)}.`,
    cart: summary,
  });
});

module.exports = {
  getCart,
  addToCart,
  updateCartItem,
  removeFromCart,
  clearCart,
  applyCouponToCart,
  computeCartSummary,
  getOrCreateCart,
};
