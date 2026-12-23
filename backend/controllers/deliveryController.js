const { pool } = require('../config/db');
const { asyncHandler } = require('../middleware/errorHandler');
const { emitOrderUpdate } = require('../services/socketService');
const { hydrateOrder } = require('./orderController');

async function getPartnerRecord(userId) {
  const [rows] = await pool.query(
    `SELECT dp.*, u.name, u.email, u.phone
     FROM delivery_partners dp
     INNER JOIN users u ON u.id = dp.user_id
     WHERE dp.user_id = ?
     LIMIT 1`,
    [userId]
  );
  return rows[0] || null;
}

const getPartnerProfile = asyncHandler(async (req, res) => {
  const partner = await getPartnerRecord(req.user.id);
  if (!partner) {
    return res.status(404).json({ success: false, message: 'Delivery partner profile not found.' });
  }

  const [[stats]] = await pool.query(
    `SELECT
       COUNT(CASE WHEN status = 'delivered' THEN 1 END) AS completed_deliveries,
       COUNT(CASE WHEN status IN ('assigned','accepted','picked_up','out_for_delivery') THEN 1 END) AS active_orders,
       COALESCE(SUM(CASE WHEN status = 'delivered' THEN delivery_earning ELSE 0 END), 0) AS earned_from_assignments,
       COALESCE(SUM(CASE WHEN status = 'delivered' AND DATE(delivered_at) = CURDATE() THEN delivery_earning ELSE 0 END), 0) AS today_earnings
     FROM delivery_assignments
     WHERE delivery_partner_id = ?`,
    [partner.id]
  );

  res.json({ success: true, partner, stats });
});

const updatePartnerProfile = asyncHandler(async (req, res) => {
  const partner = await getPartnerRecord(req.user.id);
  if (!partner) {
    return res.status(404).json({ success: false, message: 'Partner profile not found.' });
  }
  const { name, phone, vehicle_type, vehicle_number } = req.body;
  if (name || phone) {
    await pool.query('UPDATE users SET name = ?, phone = ? WHERE id = ?', [
      name || partner.name,
      phone || partner.phone,
      req.user.id,
    ]);
  }
  if (vehicle_type || vehicle_number) {
    await pool.query('UPDATE delivery_partners SET vehicle_type = ?, vehicle_number = ? WHERE id = ?', [
      vehicle_type || partner.vehicle_type,
      vehicle_number || partner.vehicle_number,
      partner.id,
    ]);
  }
  const updated = await getPartnerRecord(req.user.id);
  res.json({ success: true, message: 'Profile updated.', partner: updated });
});

const toggleAvailability = asyncHandler(async (req, res) => {
  const partner = await getPartnerRecord(req.user.id);
  if (!partner) {
    return res.status(404).json({ success: false, message: 'Partner profile not found.' });
  }
  const nextOnline = req.body.is_online !== undefined ? (req.body.is_online ? 1 : 0) : partner.is_online ? 0 : 1;
  await pool.query('UPDATE delivery_partners SET is_online = ? WHERE id = ?', [
    nextOnline,
    partner.id,
  ]);
  res.json({
    success: true,
    is_online: Boolean(nextOnline),
    message: nextOnline ? 'You are now Online and ready for deliveries.' : 'You are now Offline.',
  });
});

const getDeliveryOrders = asyncHandler(async (req, res) => {
  const partner = await getPartnerRecord(req.user.id);
  if (!partner) {
    return res.status(404).json({ success: false, message: 'Partner profile not found.' });
  }

  const { view = 'active' } = req.query;
  const statusFilter =
    view === 'history'
      ? `da.status IN ('delivered', 'rejected')`
      : view === 'all'
      ? '1=1'
      : `da.status IN ('assigned', 'accepted', 'picked_up', 'out_for_delivery')`;

  const [assignments] = await pool.query(
    `SELECT da.*,
            o.order_number, o.total_amount, o.payment_method, o.payment_status,
            o.status AS order_status, o.shipping_address_snapshot, o.delivery_instructions,
            o.estimated_delivery_minutes, o.placed_at,
            u.name AS customer_name, u.phone AS customer_phone,
            (SELECT COUNT(*) FROM order_items oi WHERE oi.order_id = o.id) AS item_count
     FROM delivery_assignments da
     INNER JOIN orders o ON o.id = da.order_id
     INNER JOIN users u ON u.id = o.user_id
     WHERE da.delivery_partner_id = ? AND ${statusFilter}
     ORDER BY da.updated_at DESC`,
    [partner.id]
  );

  const formatted = assignments.map((a) => ({
    ...a,
    shipping_address_snapshot:
      typeof a.shipping_address_snapshot === 'string'
        ? JSON.parse(a.shipping_address_snapshot)
        : a.shipping_address_snapshot,
  }));

  res.json({ success: true, orders: formatted, partner });
});

const updateDeliveryStatus = asyncHandler(async (req, res) => {
  const { id } = req.params; // order_id or assignment_id
  const { status, rejection_reason } = req.body;
  const allowed = ['accepted', 'rejected', 'picked_up', 'out_for_delivery', 'delivered'];
  if (!allowed.includes(status)) {
    return res.status(400).json({ success: false, message: 'Invalid delivery status transition.' });
  }

  const partner = await getPartnerRecord(req.user.id);
  if (!partner) {
    return res.status(404).json({ success: false, message: 'Partner profile not found.' });
  }

  const [rows] = await pool.query(
    `SELECT * FROM delivery_assignments
     WHERE (order_id = ? OR id = ?) AND delivery_partner_id = ?
     ORDER BY id DESC LIMIT 1`,
    [id, id, partner.id]
  );

  if (!rows.length) {
    return res.status(404).json({ success: false, message: 'Delivery assignment not found.' });
  }
  const assignment = rows[0];

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    const tsMap = {
      accepted: 'accepted_at',
      picked_up: 'picked_up_at',
      out_for_delivery: 'out_for_delivery_at',
      delivered: 'delivered_at',
    };
    const tsCol = tsMap[status];

    await conn.query(
      `UPDATE delivery_assignments
       SET status = ?,
           rejection_reason = COALESCE(?, rejection_reason)
           ${tsCol ? `, ${tsCol} = NOW()` : ''}
       WHERE id = ?`,
      [status, rejection_reason || null, assignment.id]
    );

    if (status === 'rejected') {
      await conn.query('UPDATE orders SET delivery_partner_id = NULL WHERE id = ?', [
        assignment.order_id,
      ]);
    } else if (status === 'accepted') {
      await conn.query(
        `UPDATE orders SET status = CASE WHEN status = 'order_placed' THEN 'order_confirmed' ELSE status END, confirmed_at = COALESCE(confirmed_at, NOW()) WHERE id = ?`,
        [assignment.order_id]
      );
    } else if (status === 'picked_up') {
      await conn.query(
        `UPDATE orders SET status = 'packed', packed_at = COALESCE(packed_at, NOW()) WHERE id = ?`,
        [assignment.order_id]
      );
    } else if (status === 'out_for_delivery') {
      await conn.query(
        `UPDATE orders SET status = 'out_for_delivery', out_for_delivery_at = COALESCE(out_for_delivery_at, NOW()) WHERE id = ?`,
        [assignment.order_id]
      );
    } else if (status === 'delivered') {
      await conn.query(
        `UPDATE orders SET status = 'delivered', payment_status = 'paid', delivered_at = NOW() WHERE id = ?`,
        [assignment.order_id]
      );
      await conn.query(
        `UPDATE payments SET status = 'paid', paid_at = COALESCE(paid_at, NOW()) WHERE order_id = ?`,
        [assignment.order_id]
      );
      if (assignment.status !== 'delivered') {
        await conn.query(
          `UPDATE delivery_partners
           SET total_deliveries = total_deliveries + 1,
               total_earnings = total_earnings + ?
           WHERE id = ?`,
          [assignment.delivery_earning, partner.id]
        );
      }
    }

    await conn.commit();
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }

  const hydrated = await hydrateOrder(assignment.order_id);
  emitOrderUpdate(hydrated);

  res.json({
    success: true,
    message: `Delivery updated to ${status.replace(/_/g, ' ')}.`,
    order: hydrated,
  });
});

module.exports = {
  getPartnerProfile,
  updatePartnerProfile,
  toggleAvailability,
  getDeliveryOrders,
  updateDeliveryStatus,
};
