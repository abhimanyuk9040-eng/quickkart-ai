const express = require('express');
const { body } = require('express-validator');
const {
  getProducts,
  getSearchSuggestions,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  addProductReview,
} = require('../controllers/productController');
const { authenticate, optionalAuth, authorize } = require('../middleware/auth');
const { uploadProductImage } = require('../middleware/upload');
const { handleValidation } = require('../middleware/validate');

const router = express.Router();

router.get('/', optionalAuth, getProducts);
router.get('/suggestions', getSearchSuggestions);
router.get('/:id', getProductById);

router.post(
  '/',
  authenticate,
  authorize('admin'),
  uploadProductImage.single('image'),
  [
    body('name').trim().isLength({ min: 2 }).withMessage('Product name is required.'),
    body('brand').trim().notEmpty().withMessage('Brand is required.'),
    body('category_id').isInt({ min: 1 }).withMessage('Valid category is required.'),
    body('unit').trim().notEmpty().withMessage('Weight/quantity unit is required.'),
    body('original_price').isFloat({ gt: 0 }).withMessage('Original price must be greater than 0.'),
    body('price').isFloat({ gt: 0 }).withMessage('Selling price must be greater than 0.'),
  ],
  handleValidation,
  createProduct
);

router.put(
  '/:id',
  authenticate,
  authorize('admin'),
  uploadProductImage.single('image'),
  updateProduct
);

router.delete('/:id', authenticate, authorize('admin'), deleteProduct);

router.post(
  '/:id/reviews',
  authenticate,
  [body('rating').isInt({ min: 1, max: 5 }).withMessage('Rating must be between 1 and 5.')],
  handleValidation,
  addProductReview
);

module.exports = router;
