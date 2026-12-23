const bcrypt = require('bcryptjs');
const PDFDocument = require('pdfkit');
const { pool } = require('../config/db');
const { asyncHandler } = require('../middleware/errorHandler');
const { toCsv, formatINR, getStoreSettingsMap } = require('../utils/helpers');
const { isRazorpayConfigured } = require('../config/razorpay');
const { isCloudinaryConfigured } = require('../config/cloudinary');

const getDashboard = asyncHandler(async (req, res) => {
  const [[kpis]] = await pool.query(
    `SELECT
       (SELECT COALESCE(SUM(total_amount), 0) FROM orders WHERE status != 'cancelled') AS total_revenue,
       (SELECT COUNT(*) FROM orders) AS total_orders,
       (SELECT COUNT(*) FROM users WHERE role = 'customer') AS total_customers,
       (SELECT COUNT(*) FROM products WHERE is_active = 1) AS total_products,
       (SELECT COUNT(*) FROM orders WHERE status IN ('order_placed', 'order_confirmed', 'preparing_order', 'packed', 'out_for_delivery')) AS pending_orders,
       (SELECT COUNT(*) FROM orders WHERE status = 'delivered') AS delivered_orders,
       (SELECT COUNT(*) FROM orders WHERE status = 'cancelled') AS cancelled_orders,
       (SELECT COUNT(*) FROM products WHERE stock_quantity <= low_stock_threshold AND is_active = 1) AS low_stock_products`
  );

  const [dailyRevenue] = await pool.query(
    `SELECT DATE_FORMAT(created_at, '%b %d') AS label,
            DATE(created_at) AS date_key,
            COALESCE(SUM(CASE WHEN status != 'cancelled' THEN total_amount ELSE 0 END), 0) AS revenue,
            COUNT(*) AS orders
     FROM orders
     WHERE created_at >= DATE_SUB(CURDATE(), INTERVAL 13 DAY)
     GROUP BY DATE(created_at), DATE_FORMAT(created_at, '%b %d')
     ORDER BY date_key ASC`
  );

  const [weeklyRevenue] = await pool.query(
    `SELECT CONCAT('W', WEEK(created_at, 1)) AS label,
            YEARWEEK(created_at, 1) AS wk,
            COALESCE(SUM(CASE WHEN status != 'cancelled' THEN total_amount ELSE 0 END), 0) AS revenue,
            COUNT(*) AS orders
     FROM orders
     WHERE created_at >= DATE_SUB(CURDATE(), INTERVAL 8 WEEK)
     GROUP BY YEARWEEK(created_at, 1), CONCAT('W', WEEK(created_at, 1))
     ORDER BY wk ASC`
  );

  const [monthlyRevenue] = await pool.query(
    `SELECT DATE_FORMAT(created_at, '%b %Y') AS label,
            DATE_FORMAT(created_at, '%Y-%m') AS ym,
            COALESCE(SUM(CASE WHEN status != 'cancelled' THEN total_amount ELSE 0 END), 0) AS revenue,
            COUNT(*) AS orders
     FROM orders
     WHERE created_at >= DATE_SUB(CURDATE(), INTERVAL 12 MONTH)
     GROUP BY DATE_FORMAT(created_at, '%Y-%m'), DATE_FORMAT(created_at, '%b %Y')
     ORDER BY ym ASC`
  );

  const [yearlyRevenue] = await pool.query(
    `SELECT CAST(YEAR(created_at) AS CHAR) AS label,
            YEAR(created_at) AS yr,
            COALESCE(SUM(CASE WHEN status != 'cancelled' THEN total_amount ELSE 0 END), 0) AS revenue,
            COUNT(*) AS orders
     FROM orders
     GROUP BY YEAR(created_at)
     ORDER BY yr ASC`
  );

  const [orderStats] = await pool.query(
    `SELECT status, COUNT(*) AS count FROM orders GROUP BY status`
  );

  const [bestSellers] = await pool.query(
    `SELECT oi.product_id, oi.product_name, oi.product_brand,
            SUM(oi.quantity) AS units_sold,
            SUM(oi.total_price) AS revenue
     FROM order_items oi
     INNER JOIN orders o ON o.id = oi.order_id
     WHERE o.status != 'cancelled'
     GROUP BY oi.product_id, oi.product_name, oi.product_brand
     ORDER BY units_sold DESC
     LIMIT 8`
  );

  const [lowStockItems] = await pool.query(
    `SELECT p.id, p.name, p.brand, p.unit, p.stock_quantity, p.low_stock_threshold, p.image_url, c.name AS category_name
     FROM products p
     INNER JOIN categories c ON c.id = p.category_id
     WHERE p.stock_quantity <= p.low_stock_threshold
     ORDER BY p.stock_quantity ASC
     LIMIT 10`
  );

  const [recentOrders] = await pool.query(
    `SELECT o.id, o.order_number, o.total_amount, o.status, o.payment_method, o.payment_status, o.created_at,
            u.name AS customer_name
     FROM orders o
     INNER JOIN users u ON u.id = o.user_id
     ORDER BY o.created_at DESC
     LIMIT 8`
  );

  res.json({
    success: true,
    kpis,
    charts: {
      daily: dailyRevenue,
      weekly: weeklyRevenue,
      monthly: monthlyRevenue,
      yearly: yearlyRevenue,
    },
    orderStats,
    bestSellers,
    lowStockItems,
    recentOrders,
  });
});

const getCustomers = asyncHandler(async (req, res) => {
  const { search } = req.query;
  const conditions = [`u.role = 'customer'`];
  const params = [];

  if (search && String(search).trim()) {
    const q = `%${String(search).trim()}%`;
    conditions.push('(u.name LIKE ? OR u.email LIKE ? OR u.phone LIKE ?)');
    params.push(q, q, q);
  }

  const [customers] = await pool.query(
    `SELECT u.id, u.name, u.email, u.phone, u.is_active, u.last_login_at, u.created_at,
            COUNT(o.id) AS total_orders,
            COALESCE(SUM(CASE WHEN o.status != 'cancelled' THEN o.total_amount ELSE 0 END), 0) AS total_spent
     FROM users u
     LEFT JOIN orders o ON o.user_id = u.id
     WHERE ${conditions.join(' AND ')}
     GROUP BY u.id
     ORDER BY u.created_at DESC`,
    params
  );

  res.json({ success: true, customers });
});

const toggleCustomerStatus = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const [rows] = await pool.query(
    `SELECT id, is_active FROM users WHERE id = ? AND role = 'customer' LIMIT 1`,
    [id]
  );
  if (!rows.length) {
    return res.status(404).json({ success: false, message: 'Customer not found.' });
  }
  const nextStatus = req.body.is_active !== undefined ? (req.body.is_active ? 1 : 0) : rows[0].is_active ? 0 : 1;
  await pool.query('UPDATE users SET is_active = ? WHERE id = ?', [nextStatus, id]);
  res.json({
    success: true,
    is_active: Boolean(nextStatus),
    message: `Customer account ${nextStatus ? 'activated' : 'deactivated'}.`,
  });
});

const getDeliveryPartners = asyncHandler(async (req, res) => {
  const [partners] = await pool.query(
    `SELECT dp.*, u.name, u.email, u.phone, u.is_active, u.created_at,
            (SELECT COUNT(*) FROM delivery_assignments da WHERE da.delivery_partner_id = dp.id AND da.status IN ('assigned','accepted','picked_up','out_for_delivery')) AS active_assignments
     FROM delivery_partners dp
     INNER JOIN users u ON u.id = dp.user_id
     ORDER BY dp.is_online DESC, dp.total_deliveries DESC`
  );
  res.json({ success: true, partners });
});

const createDeliveryPartner = asyncHandler(async (req, res) => {
  const { name, email, phone, password, vehicle_type, vehicle_number, license_number } = req.body;
  const normalizedEmail = String(email).trim().toLowerCase();

  const [existing] = await pool.query('SELECT id FROM users WHERE email = ? LIMIT 1', [
    normalizedEmail,
  ]);
  if (existing.length) {
    return res.status(409).json({ success: false, message: 'Email already registered.' });
  }

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const hash = await bcrypt.hash(password || 'Partner@123', 10);
    const [uRes] = await conn.query(
      `INSERT INTO users (name, email, phone, password_hash, role, is_active)
       VALUES (?, ?, ?, ?, 'delivery_partner', 1)`,
      [String(name).trim(), normalizedEmail, phone || null, hash]
    );
    const [dpRes] = await conn.query(
      `INSERT INTO delivery_partners (user_id, vehicle_type, vehicle_number, license_number, is_online)
       VALUES (?, ?, ?, ?, 0)`,
      [uRes.insertId, vehicle_type || 'Electric Scooter', vehicle_number, license_number || null]
    );
    await conn.commit();

    res.status(201).json({
      success: true,
      message: 'Delivery partner added.',
      partner_id: dpRes.insertId,
    });
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
});

const togglePartnerActive = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const [rows] = await pool.query(
    `SELECT dp.id, dp.user_id, u.is_active FROM delivery_partners dp INNER JOIN users u ON u.id = dp.user_id WHERE dp.id = ?`,
    [id]
  );
  if (!rows.length) {
    return res.status(404).json({ success: false, message: 'Delivery partner not found.' });
  }
  const next = rows[0].is_active ? 0 : 1;
  await pool.query('UPDATE users SET is_active = ? WHERE id = ?', [next, rows[0].user_id]);
  if (!next) {
    await pool.query('UPDATE delivery_partners SET is_online = 0 WHERE id = ?', [id]);
  }
  res.json({
    success: true,
    is_active: Boolean(next),
    message: `Delivery partner ${next ? 'activated' : 'deactivated'}.`,
  });
});

const getInventory = asyncHandler(async (req, res) => {
  const [products] = await pool.query(
    `SELECT p.id, p.name, p.brand, p.sku, p.unit, p.stock_quantity, p.low_stock_threshold,
            p.price, p.is_active, p.image_url, c.name AS category_name
     FROM products p
     INNER JOIN categories c ON c.id = p.category_id
     ORDER BY (p.stock_quantity <= p.low_stock_threshold) DESC, p.stock_quantity ASC`
  );

  const [logs] = await pool.query(
    `SELECT il.*, p.name AS product_name, u.name AS performed_by_name
     FROM inventory_logs il
     INNER JOIN products p ON p.id = il.product_id
     LEFT JOIN users u ON u.id = il.performed_by
     ORDER BY il.created_at DESC
     LIMIT 60`
  );

  res.json({ success: true, products, logs });
});

const adjustInventory = asyncHandler(async (req, res) => {
  const { product_id, change_quantity, reason = 'restock', note = '' } = req.body;
  const delta = Number(change_quantity);
  if (!delta || Number.isNaN(delta)) {
    return res.status(400).json({ success: false, message: 'Please enter a valid non-zero quantity.' });
  }

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const [pRows] = await conn.query(
      'SELECT id, name, stock_quantity FROM products WHERE id = ? LIMIT 1 FOR UPDATE',
      [product_id]
    );
    if (!pRows.length) {
      await conn.rollback();
      return res.status(404).json({ success: false, message: 'Product not found.' });
    }
    const prev = pRows[0].stock_quantity;
    const nextStock = Math.max(0, prev + delta);
    await conn.query('UPDATE products SET stock_quantity = ? WHERE id = ?', [nextStock, product_id]);
    await conn.query(
      `INSERT INTO inventory_logs (product_id, change_quantity, previous_stock, new_stock, reason, note, performed_by)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [product_id, nextStock - prev, prev, nextStock, reason, note || 'Admin adjustment', req.user.id]
    );
    await conn.commit();
    res.json({
      success: true,
      message: `Stock updated for ${pRows[0].name}: ${prev} → ${nextStock}.`,
      new_stock: nextStock,
    });
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
});

async function buildReportData(type = 'daily') {
  switch (type) {
    case 'daily': {
      const [rows] = await pool.query(
        `SELECT DATE_FORMAT(created_at, '%Y-%m-%d') AS period,
                COUNT(*) AS total_orders,
                SUM(CASE WHEN status = 'delivered' THEN 1 ELSE 0 END) AS delivered_orders,
                SUM(CASE WHEN status = 'cancelled' THEN 1 ELSE 0 END) AS cancelled_orders,
                ROUND(COALESCE(SUM(CASE WHEN status != 'cancelled' THEN total_amount ELSE 0 END), 0), 2) AS revenue
         FROM orders
         WHERE created_at >= DATE_SUB(CURDATE(), INTERVAL 30 DAY)
         GROUP BY DATE_FORMAT(created_at, '%Y-%m-%d')
         ORDER BY period DESC`
      );
      return {
        title: 'Daily Sales Report (Last 30 Days)',
        headers: [
          { key: 'period', label: 'Date' },
          { key: 'total_orders', label: 'Total Orders' },
          { key: 'delivered_orders', label: 'Delivered' },
          { key: 'cancelled_orders', label: 'Cancelled' },
          { key: 'revenue', label: 'Revenue (INR)' },
        ],
        rows,
      };
    }
    case 'weekly': {
      const [rows] = await pool.query(
        `SELECT CONCAT(YEAR(created_at), '-W', LPAD(WEEK(created_at, 1), 2, '0')) AS period,
                COUNT(*) AS total_orders,
                SUM(CASE WHEN status = 'delivered' THEN 1 ELSE 0 END) AS delivered_orders,
                ROUND(COALESCE(SUM(CASE WHEN status != 'cancelled' THEN total_amount ELSE 0 END), 0), 2) AS revenue
         FROM orders
         GROUP BY YEAR(created_at), WEEK(created_at, 1)
         ORDER BY period DESC`
      );
      return {
        title: 'Weekly Sales Report',
        headers: [
          { key: 'period', label: 'Week' },
          { key: 'total_orders', label: 'Total Orders' },
          { key: 'delivered_orders', label: 'Delivered' },
          { key: 'revenue', label: 'Revenue (INR)' },
        ],
        rows,
      };
    }
    case 'monthly': {
      const [rows] = await pool.query(
        `SELECT DATE_FORMAT(created_at, '%Y-%m') AS period,
                COUNT(*) AS total_orders,
                SUM(CASE WHEN status = 'delivered' THEN 1 ELSE 0 END) AS delivered_orders,
                ROUND(COALESCE(SUM(CASE WHEN status != 'cancelled' THEN total_amount ELSE 0 END), 0), 2) AS revenue
         FROM orders
         GROUP BY DATE_FORMAT(created_at, '%Y-%m')
         ORDER BY period DESC`
      );
      return {
        title: 'Monthly Sales Report',
        headers: [
          { key: 'period', label: 'Month' },
          { key: 'total_orders', label: 'Total Orders' },
          { key: 'delivered_orders', label: 'Delivered' },
          { key: 'revenue', label: 'Revenue (INR)' },
        ],
        rows,
      };
    }
    case 'yearly': {
      const [rows] = await pool.query(
        `SELECT CAST(YEAR(created_at) AS CHAR) AS period,
                COUNT(*) AS total_orders,
                SUM(CASE WHEN status = 'delivered' THEN 1 ELSE 0 END) AS delivered_orders,
                ROUND(COALESCE(SUM(CASE WHEN status != 'cancelled' THEN total_amount ELSE 0 END), 0), 2) AS revenue
         FROM orders
         GROUP BY YEAR(created_at)
         ORDER BY period DESC`
      );
      return {
        title: 'Yearly Sales Report',
        headers: [
          { key: 'period', label: 'Year' },
          { key: 'total_orders', label: 'Total Orders' },
          { key: 'delivered_orders', label: 'Delivered' },
          { key: 'revenue', label: 'Revenue (INR)' },
        ],
        rows,
      };
    }
    case 'products': {
      const [rows] = await pool.query(
        `SELECT p.sku, p.name, p.brand, c.name AS category_name, p.stock_quantity,
                COALESCE(SUM(CASE WHEN o.status != 'cancelled' THEN oi.quantity ELSE 0 END), 0) AS units_sold,
                ROUND(COALESCE(SUM(CASE WHEN o.status != 'cancelled' THEN oi.total_price ELSE 0 END), 0), 2) AS revenue
         FROM products p
         INNER JOIN categories c ON c.id = p.category_id
         LEFT JOIN order_items oi ON oi.product_id = p.id
         LEFT JOIN orders o ON o.id = oi.order_id
         GROUP BY p.id
         ORDER BY revenue DESC`
      );
      return {
        title: 'Product Sales Report',
        headers: [
          { key: 'sku', label: 'SKU' },
          { key: 'name', label: 'Product' },
          { key: 'category_name', label: 'Category' },
          { key: 'stock_quantity', label: 'Stock' },
          { key: 'units_sold', label: 'Units Sold' },
          { key: 'revenue', label: 'Revenue (INR)' },
        ],
        rows,
      };
    }
    case 'customers': {
      const [rows] = await pool.query(
        `SELECT u.id, u.name, u.email, u.phone,
                COUNT(o.id) AS total_orders,
                ROUND(COALESCE(SUM(CASE WHEN o.status != 'cancelled' THEN o.total_amount ELSE 0 END), 0), 2) AS total_spent
         FROM users u
         LEFT JOIN orders o ON o.user_id = u.id
         WHERE u.role = 'customer'
         GROUP BY u.id
         ORDER BY total_spent DESC`
      );
      return {
        title: 'Customer Report',
        headers: [
          { key: 'name', label: 'Customer Name' },
          { key: 'email', label: 'Email' },
          { key: 'phone', label: 'Phone' },
          { key: 'total_orders', label: 'Orders' },
          { key: 'total_spent', label: 'Total Spent (INR)' },
        ],
        rows,
      };
    }
    case 'orders':
    default: {
      const [rows] = await pool.query(
        `SELECT o.order_number, u.name AS customer_name, o.status, o.payment_method,
                o.payment_status, ROUND(o.total_amount, 2) AS total_amount,
                DATE_FORMAT(o.created_at, '%Y-%m-%d %H:%i') AS created_at
         FROM orders o
         INNER JOIN users u ON u.id = o.user_id
         ORDER BY o.created_at DESC`
      );
      return {
        title: 'Orders Report',
        headers: [
          { key: 'order_number', label: 'Order #' },
          { key: 'customer_name', label: 'Customer' },
          { key: 'status', label: 'Status' },
          { key: 'payment_method', label: 'Payment' },
          { key: 'payment_status', label: 'Pay Status' },
          { key: 'total_amount', label: 'Amount (INR)' },
          { key: 'created_at', label: 'Date' },
        ],
        rows,
      };
    }
  }
}

const getReports = asyncHandler(async (req, res) => {
  const { type = 'daily', format = 'json' } = req.query;
  const report = await buildReportData(type);

  if (format === 'csv') {
    const csv = toCsv(report.headers, report.rows);
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="quickkart-${type}-report.csv"`);
    return res.send(csv);
  }

  if (format === 'pdf') {
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="quickkart-${type}-report.pdf"`);

    const doc = new PDFDocument({ margin: 40, size: 'A4' });
    doc.pipe(res);

    doc.fillColor('#111111').fontSize(20).font('Helvetica-Bold').text('QuickKart', { continued: true });
    doc.fillColor('#D4A900').fontSize(12).text('   Analytics Report');
    doc.moveDown(0.5);
    doc.fillColor('#111111').fontSize(14).font('Helvetica-Bold').text(report.title);
    doc.fillColor('#666666').fontSize(9).font('Helvetica').text(`Generated on: ${new Date().toLocaleString('en-IN')}`);
    doc.moveDown(1);

    const colWidth = (doc.page.width - 80) / report.headers.length;
    let y = doc.y;

    doc.rect(40, y - 4, doc.page.width - 80, 22).fill('#F7D51D');
    doc.fillColor('#111111').fontSize(8.5).font('Helvetica-Bold');
    report.headers.forEach((h, i) => {
      doc.text(h.label, 44 + i * colWidth, y + 2, { width: colWidth - 6, ellipsis: true });
    });
    y += 24;

    doc.font('Helvetica').fontSize(8).fillColor('#222222');
    report.rows.forEach((row, idx) => {
      if (y > doc.page.height - 60) {
        doc.addPage();
        y = 40;
      }
      if (idx % 2 === 0) {
        doc.rect(40, y - 2, doc.page.width - 80, 18).fill('#F9F9F9');
        doc.fillColor('#222222');
      }
      report.headers.forEach((h, i) => {
        const val = h.key === 'revenue' || h.key === 'total_spent' || h.key === 'total_amount'
          ? formatINR(row[h.key])
          : String(row[h.key] ?? '');
        doc.text(val, 44 + i * colWidth, y + 2, { width: colWidth - 6, ellipsis: true });
      });
      y += 18;
    });

    if (!report.rows.length) {
      doc.text('No records found for this report period.', 44, y + 8);
    }

    doc.end();
    return;
  }

  res.json({ success: true, type, ...report });
});

const getSettings = asyncHandler(async (req, res) => {
  const settings = await getStoreSettingsMap(pool);
  res.json({
    success: true,
    settings,
    integrations: {
      razorpay: isRazorpayConfigured,
      cloudinary: isCloudinaryConfigured,
    },
  });
});

const updateSettings = asyncHandler(async (req, res) => {
  const allowedKeys = [
    'store_name',
    'store_tagline',
    'support_email',
    'support_phone',
    'dark_store_address',
    'delivery_fee',
    'free_delivery_threshold',
    'handling_fee',
    'default_eta_minutes',
    'delivery_partner_payout',
  ];

  for (const key of allowedKeys) {
    if (req.body[key] !== undefined) {
      await pool.query(
        `INSERT INTO store_settings (setting_key, setting_value) VALUES (?, ?)
         ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value)`,
        [key, String(req.body[key])]
      );
    }
  }

  const settings = await getStoreSettingsMap(pool);
  res.json({ success: true, message: 'Settings saved successfully.', settings });
});

module.exports = {
  getDashboard,
  getCustomers,
  toggleCustomerStatus,
  getDeliveryPartners,
  createDeliveryPartner,
  togglePartnerActive,
  getInventory,
  adjustInventory,
  getReports,
  getSettings,
  updateSettings,
};
