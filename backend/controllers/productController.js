const { pool } = require('../config/db');
const { asyncHandler } = require('../middleware/errorHandler');
const { slugify, computeDiscountPercent } = require('../utils/helpers');
const { uploadToCloudinary } = require('../config/cloudinary');

const getProducts = asyncHandler(async (req, res) => {
  const {
    category,
    search,
    sort = 'featured',
    minPrice,
    maxPrice,
    inStock,
    brand,
    popular,
    bestseller,
    recommended,
    discounted,
    lowStock,
    includeInactive,
    page = 1,
    limit = 40,
  } = req.query;

  const conditions = [];
  const params = [];

  if (!(includeInactive === 'true' && req.user?.role === 'admin')) {
    conditions.push('p.is_active = 1');
  }

  if (category) {
    if (!Number.isNaN(Number(category))) {
      conditions.push('p.category_id = ?');
      params.push(Number(category));
    } else {
      conditions.push('c.slug = ?');
      params.push(String(category));
    }
  }

  if (search && String(search).trim()) {
    const q = `%${String(search).trim()}%`;
    conditions.push('(p.name LIKE ? OR p.brand LIKE ? OR c.name LIKE ? OR p.description LIKE ?)');
    params.push(q, q, q, q);
  }

  if (brand) {
    conditions.push('p.brand = ?');
    params.push(String(brand));
  }

  if (minPrice !== undefined && minPrice !== '') {
    conditions.push('p.price >= ?');
    params.push(Number(minPrice));
  }

  if (maxPrice !== undefined && maxPrice !== '') {
    conditions.push('p.price <= ?');
    params.push(Number(maxPrice));
  }

  if (inStock === 'true') {
    conditions.push('p.stock_quantity > 0');
  }

  if (popular === 'true') {
    conditions.push('p.is_popular = 1');
  }

  if (bestseller === 'true') {
    conditions.push('p.is_bestseller = 1');
  }

  if (recommended === 'true') {
    conditions.push('p.is_recommended = 1');
  }

  if (discounted === 'true') {
    conditions.push('p.discount_percent >= 15');
  }

  if (lowStock === 'true') {
    conditions.push('p.stock_quantity <= p.low_stock_threshold');
  }

  const whereSql = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';

  const sortMap = {
    featured: 'p.is_bestseller DESC, p.is_popular DESC, p.id DESC',
    price_asc: 'p.price ASC',
    price_desc: 'p.price DESC',
    discount: 'p.discount_percent DESC',
    newest: 'p.created_at DESC, p.id DESC',
    rating: 'p.rating_avg DESC, p.rating_count DESC',
    name_asc: 'p.name ASC',
    stock_asc: 'p.stock_quantity ASC',
  };
  const orderBy = sortMap[sort] || sortMap.featured;

  const pageNum = Math.max(1, Number(page) || 1);
  const limitNum = Math.min(100, Math.max(1, Number(limit) || 40));
  const offset = (pageNum - 1) * limitNum;

  const [[{ total }]] = await pool.query(
    `SELECT COUNT(*) AS total
     FROM products p
     INNER JOIN categories c ON c.id = p.category_id
     ${whereSql}`,
    params
  );

  const [products] = await pool.query(
    `SELECT p.*, c.name AS category_name, c.slug AS category_slug
     FROM products p
     INNER JOIN categories c ON c.id = p.category_id
     ${whereSql}
     ORDER BY ${orderBy}
     LIMIT ? OFFSET ?`,
    [...params, limitNum, offset]
  );

  const [brands] = await pool.query(
    `SELECT DISTINCT p.brand FROM products p WHERE p.is_active = 1 ORDER BY p.brand ASC`
  );

  res.json({
    success: true,
    products,
    brands: brands.map((b) => b.brand),
    pagination: {
      total,
      page: pageNum,
      limit: limitNum,
      totalPages: Math.ceil(total / limitNum),
    },
  });
});

const getSearchSuggestions = asyncHandler(async (req, res) => {
  const q = String(req.query.q || '').trim();
  if (!q) {
    return res.json({ success: true, products: [], categories: [] });
  }
  const like = `%${q}%`;
  const [products] = await pool.query(
    `SELECT p.id, p.name, p.brand, p.unit, p.price, p.original_price, p.discount_percent,
            p.image_url, c.name AS category_name, c.slug AS category_slug
     FROM products p
     INNER JOIN categories c ON c.id = p.category_id
     WHERE p.is_active = 1 AND (p.name LIKE ? OR p.brand LIKE ? OR c.name LIKE ?)
     ORDER BY p.is_popular DESC, p.rating_avg DESC
     LIMIT 8`,
    [like, like, like]
  );

  const [categories] = await pool.query(
    `SELECT id, name, slug, image_url FROM categories
     WHERE is_active = 1 AND name LIKE ?
     LIMIT 4`,
    [like]
  );

  res.json({ success: true, products, categories });
});

const getProductById = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const [rows] = await pool.query(
    `SELECT p.*, c.name AS category_name, c.slug AS category_slug
     FROM products p
     INNER JOIN categories c ON c.id = p.category_id
     WHERE p.id = ? OR p.slug = ?
     LIMIT 1`,
    [Number.isNaN(Number(id)) ? -1 : Number(id), id]
  );

  if (!rows.length) {
    return res.status(404).json({ success: false, message: 'Product not found.' });
  }

  const product = rows[0];

  const [similar] = await pool.query(
    `SELECT p.*, c.name AS category_name, c.slug AS category_slug
     FROM products p
     INNER JOIN categories c ON c.id = p.category_id
     WHERE p.category_id = ? AND p.id != ? AND p.is_active = 1
     ORDER BY p.is_popular DESC, p.rating_avg DESC
     LIMIT 6`,
    [product.category_id, product.id]
  );

  const [reviews] = await pool.query(
    `SELECT r.id, r.rating, r.title, r.comment, r.created_at, u.name AS user_name
     FROM reviews r
     INNER JOIN users u ON u.id = r.user_id
     WHERE r.product_id = ?
     ORDER BY r.created_at DESC
     LIMIT 20`,
    [product.id]
  );

  res.json({ success: true, product, similar, reviews });
});

const createProduct = asyncHandler(async (req, res) => {
  const {
    category_id,
    name,
    brand,
    description,
    unit,
    sku,
    original_price,
    price,
    stock_quantity = 0,
    low_stock_threshold = 10,
    is_popular = false,
    is_bestseller = false,
    is_recommended = false,
    is_active = true,
    image_url,
  } = req.body;

  const baseSlug = slugify(name);
  const slug = `${baseSlug}-${Date.now().toString(36).slice(-4)}`;
  const orig = Number(original_price);
  const sell = Number(price);
  const discount = computeDiscountPercent(orig, sell);

  let finalImage = image_url || `/uploads/products/${baseSlug}.svg`;
  if (req.file) {
    const cloudUrl = await uploadToCloudinary(req.file.path, 'quickkart/products');
    finalImage = cloudUrl || `/uploads/products/${req.file.filename}`;
  }

  const toBool = (v) => (v === true || v === 'true' || v === 1 || v === '1' ? 1 : 0);

  const [result] = await pool.query(
    `INSERT INTO products
      (category_id, name, slug, brand, description, unit, sku, original_price, price, discount_percent,
       stock_quantity, low_stock_threshold, image_url, is_popular, is_bestseller, is_recommended, is_active)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      Number(category_id),
      String(name).trim(),
      slug,
      String(brand).trim(),
      description || '',
      String(unit).trim(),
      sku || `QK-${Date.now().toString(36).toUpperCase()}`,
      orig,
      sell,
      discount,
      Number(stock_quantity) || 0,
      Number(low_stock_threshold) || 10,
      finalImage,
      toBool(is_popular),
      toBool(is_bestseller),
      toBool(is_recommended),
      is_active === false || is_active === 'false' || is_active === 0 ? 0 : 1,
    ]
  );

  const stock = Number(stock_quantity) || 0;
  if (stock > 0) {
    await pool.query(
      `INSERT INTO inventory_logs (product_id, change_quantity, previous_stock, new_stock, reason, note, performed_by)
       VALUES (?, ?, 0, ?, 'initial_stock', 'Added via Admin Product Management', ?)`,
      [result.insertId, stock, stock, req.user.id]
    );
  }

  const [rows] = await pool.query(
    `SELECT p.*, c.name AS category_name, c.slug AS category_slug
     FROM products p INNER JOIN categories c ON c.id = p.category_id
     WHERE p.id = ?`,
    [result.insertId]
  );

  res.status(201).json({
    success: true,
    message: 'Product added successfully.',
    product: rows[0],
  });
});

const updateProduct = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const [existingRows] = await pool.query('SELECT * FROM products WHERE id = ? LIMIT 1', [id]);
  if (!existingRows.length) {
    return res.status(404).json({ success: false, message: 'Product not found.' });
  }
  const current = existingRows[0];

  const toBool = (v, fallback) => {
    if (v === undefined) return fallback;
    return v === true || v === 'true' || v === 1 || v === '1' ? 1 : 0;
  };

  const orig = req.body.original_price !== undefined ? Number(req.body.original_price) : current.original_price;
  const sell = req.body.price !== undefined ? Number(req.body.price) : current.price;
  const discount = computeDiscountPercent(orig, sell);
  const newStock =
    req.body.stock_quantity !== undefined ? Number(req.body.stock_quantity) : current.stock_quantity;

  let finalImage = req.body.image_url !== undefined ? req.body.image_url : current.image_url;
  if (req.file) {
    const cloudUrl = await uploadToCloudinary(req.file.path, 'quickkart/products');
    finalImage = cloudUrl || `/uploads/products/${req.file.filename}`;
  }

  await pool.query(
    `UPDATE products
     SET category_id = ?, name = ?, brand = ?, description = ?, unit = ?, sku = ?,
         original_price = ?, price = ?, discount_percent = ?, stock_quantity = ?,
         low_stock_threshold = ?, image_url = ?, is_popular = ?, is_bestseller = ?,
         is_recommended = ?, is_active = ?
     WHERE id = ?`,
    [
      req.body.category_id !== undefined ? Number(req.body.category_id) : current.category_id,
      req.body.name !== undefined ? String(req.body.name).trim() : current.name,
      req.body.brand !== undefined ? String(req.body.brand).trim() : current.brand,
      req.body.description !== undefined ? req.body.description : current.description,
      req.body.unit !== undefined ? String(req.body.unit).trim() : current.unit,
      req.body.sku !== undefined ? req.body.sku : current.sku,
      orig,
      sell,
      discount,
      newStock,
      req.body.low_stock_threshold !== undefined
        ? Number(req.body.low_stock_threshold)
        : current.low_stock_threshold,
      finalImage,
      toBool(req.body.is_popular, current.is_popular),
      toBool(req.body.is_bestseller, current.is_bestseller),
      toBool(req.body.is_recommended, current.is_recommended),
      toBool(req.body.is_active, current.is_active),
      id,
    ]
  );

  if (newStock !== current.stock_quantity) {
    const diff = newStock - current.stock_quantity;
    await pool.query(
      `INSERT INTO inventory_logs (product_id, change_quantity, previous_stock, new_stock, reason, note, performed_by)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        id,
        diff,
        current.stock_quantity,
        newStock,
        diff > 0 ? 'restock' : 'manual_adjustment',
        'Updated via Admin Product Management',
        req.user.id,
      ]
    );
  }

  const [rows] = await pool.query(
    `SELECT p.*, c.name AS category_name, c.slug AS category_slug
     FROM products p INNER JOIN categories c ON c.id = p.category_id
     WHERE p.id = ?`,
    [id]
  );

  res.json({ success: true, message: 'Product updated successfully.', product: rows[0] });
});

const deleteProduct = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const [result] = await pool.query('DELETE FROM products WHERE id = ?', [id]);
  if (result.affectedRows === 0) {
    return res.status(404).json({ success: false, message: 'Product not found.' });
  }
  res.json({ success: true, message: 'Product deleted successfully.' });
});

const addProductReview = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { rating, title, comment } = req.body;

  const [prod] = await pool.query('SELECT id FROM products WHERE id = ? LIMIT 1', [id]);
  if (!prod.length) {
    return res.status(404).json({ success: false, message: 'Product not found.' });
  }

  await pool.query(
    `INSERT INTO reviews (product_id, user_id, rating, title, comment)
     VALUES (?, ?, ?, ?, ?)
     ON DUPLICATE KEY UPDATE rating = VALUES(rating), title = VALUES(title), comment = VALUES(comment), updated_at = NOW()`,
    [id, req.user.id, Number(rating), title || null, comment || null]
  );

  const [[stats]] = await pool.query(
    'SELECT ROUND(AVG(rating), 2) AS avg_rating, COUNT(*) AS cnt FROM reviews WHERE product_id = ?',
    [id]
  );
  await pool.query('UPDATE products SET rating_avg = ?, rating_count = ? WHERE id = ?', [
    stats.avg_rating || 4.5,
    stats.cnt || 0,
    id,
  ]);

  res.status(201).json({ success: true, message: 'Review submitted successfully.' });
});

module.exports = {
  getProducts,
  getSearchSuggestions,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  addProductReview,
};
