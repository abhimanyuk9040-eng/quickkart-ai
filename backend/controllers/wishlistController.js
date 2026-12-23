const { pool } = require('../config/db');
const { asyncHandler } = require('../middleware/errorHandler');

async function getOrCreateWishlist(userId) {
  let [rows] = await pool.query('SELECT * FROM wishlists WHERE user_id = ? LIMIT 1', [userId]);
  if (!rows.length) {
    const [result] = await pool.query('INSERT INTO wishlists (user_id) VALUES (?)', [userId]);
    rows = [{ id: result.insertId, user_id: userId }];
  }
  return rows[0];
}

const getWishlist = asyncHandler(async (req, res) => {
  const wishlist = await getOrCreateWishlist(req.user.id);
  const [items] = await pool.query(
    `SELECT wi.id AS wishlist_item_id, wi.created_at AS added_at, p.*, c.name AS category_name, c.slug AS category_slug
     FROM wishlist_items wi
     INNER JOIN products p ON p.id = wi.product_id
     INNER JOIN categories c ON c.id = p.category_id
     WHERE wi.wishlist_id = ?
     ORDER BY wi.created_at DESC`,
    [wishlist.id]
  );
  res.json({ success: true, items });
});

const toggleWishlist = asyncHandler(async (req, res) => {
  const productId = Number(req.body.product_id || req.params.productId);
  const wishlist = await getOrCreateWishlist(req.user.id);

  const [existing] = await pool.query(
    'SELECT id FROM wishlist_items WHERE wishlist_id = ? AND product_id = ? LIMIT 1',
    [wishlist.id, productId]
  );

  if (existing.length) {
    await pool.query('DELETE FROM wishlist_items WHERE id = ?', [existing[0].id]);
    return res.json({ success: true, saved: false, message: 'Removed from wishlist.' });
  }

  await pool.query('INSERT INTO wishlist_items (wishlist_id, product_id) VALUES (?, ?)', [
    wishlist.id,
    productId,
  ]);
  res.json({ success: true, saved: true, message: 'Saved to wishlist.' });
});

module.exports = { getWishlist, toggleWishlist };
