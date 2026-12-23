const { pool } = require('../config/db');
const { asyncHandler } = require('../middleware/errorHandler');
const { slugify } = require('../utils/helpers');
const { uploadToCloudinary } = require('../config/cloudinary');

const getCategories = asyncHandler(async (req, res) => {
  const includeInactive = req.query.includeInactive === 'true' && req.user?.role === 'admin';
  const whereClause = includeInactive ? '' : 'WHERE c.is_active = 1';

  const [rows] = await pool.query(
    `SELECT c.id, c.name, c.slug, c.description, c.image_url, c.accent_color,
            c.display_order, c.is_active, c.created_at,
            COUNT(CASE WHEN p.is_active = 1 THEN 1 END) AS product_count
     FROM categories c
     LEFT JOIN products p ON p.category_id = c.id
     ${whereClause}
     GROUP BY c.id
     ORDER BY c.display_order ASC, c.name ASC`
  );

  res.json({ success: true, categories: rows });
});

const getCategoryBySlug = asyncHandler(async (req, res) => {
  const { slug } = req.params;
  const [rows] = await pool.query(
    `SELECT c.*, COUNT(CASE WHEN p.is_active = 1 THEN 1 END) AS product_count
     FROM categories c
     LEFT JOIN products p ON p.category_id = c.id
     WHERE c.slug = ? OR c.id = ?
     GROUP BY c.id
     LIMIT 1`,
    [slug, Number.isNaN(Number(slug)) ? -1 : Number(slug)]
  );
  if (!rows.length) {
    return res.status(404).json({ success: false, message: 'Category not found.' });
  }
  res.json({ success: true, category: rows[0] });
});

const createCategory = asyncHandler(async (req, res) => {
  const { name, description, accent_color, display_order, is_active, image_url } = req.body;
  const slug = slugify(name);
  let finalImage = image_url || `/uploads/categories/${slug}.svg`;

  if (req.file) {
    const cloudUrl = await uploadToCloudinary(req.file.path, 'quickkart/categories');
    finalImage = cloudUrl || `/uploads/categories/${req.file.filename}`;
  }

  const [result] = await pool.query(
    `INSERT INTO categories (name, slug, description, image_url, accent_color, display_order, is_active)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [
      String(name).trim(),
      slug,
      description || null,
      finalImage,
      accent_color || '#F7D51D',
      Number(display_order) || 0,
      is_active === undefined ? 1 : is_active ? 1 : 0,
    ]
  );

  const [rows] = await pool.query('SELECT * FROM categories WHERE id = ?', [result.insertId]);
  res.status(201).json({
    success: true,
    message: 'Category created successfully.',
    category: { ...rows[0], product_count: 0 },
  });
});

const updateCategory = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const [existing] = await pool.query('SELECT * FROM categories WHERE id = ? LIMIT 1', [id]);
  if (!existing.length) {
    return res.status(404).json({ success: false, message: 'Category not found.' });
  }

  const current = existing[0];
  const name = req.body.name !== undefined ? String(req.body.name).trim() : current.name;
  const slug = req.body.name !== undefined ? slugify(name) : current.slug;
  let finalImage = req.body.image_url !== undefined ? req.body.image_url : current.image_url;

  if (req.file) {
    const cloudUrl = await uploadToCloudinary(req.file.path, 'quickkart/categories');
    finalImage = cloudUrl || `/uploads/categories/${req.file.filename}`;
  }

  await pool.query(
    `UPDATE categories
     SET name = ?, slug = ?, description = ?, image_url = ?, accent_color = ?, display_order = ?, is_active = ?
     WHERE id = ?`,
    [
      name,
      slug,
      req.body.description !== undefined ? req.body.description : current.description,
      finalImage,
      req.body.accent_color || current.accent_color,
      req.body.display_order !== undefined ? Number(req.body.display_order) : current.display_order,
      req.body.is_active !== undefined ? (req.body.is_active === 'false' || req.body.is_active === false || req.body.is_active === 0 ? 0 : 1) : current.is_active,
      id,
    ]
  );

  const [rows] = await pool.query('SELECT * FROM categories WHERE id = ?', [id]);
  res.json({ success: true, message: 'Category updated successfully.', category: rows[0] });
});

const deleteCategory = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const [products] = await pool.query('SELECT COUNT(*) AS cnt FROM products WHERE category_id = ?', [id]);
  if (products[0].cnt > 0) {
    return res.status(400).json({
      success: false,
      message: 'Cannot delete category with existing products. Reassign or delete those products first.',
    });
  }
  const [result] = await pool.query('DELETE FROM categories WHERE id = ?', [id]);
  if (result.affectedRows === 0) {
    return res.status(404).json({ success: false, message: 'Category not found.' });
  }
  res.json({ success: true, message: 'Category deleted successfully.' });
});

module.exports = {
  getCategories,
  getCategoryBySlug,
  createCategory,
  updateCategory,
  deleteCategory,
};
