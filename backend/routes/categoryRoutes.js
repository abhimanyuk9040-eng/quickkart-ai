const express = require('express');
const { body } = require('express-validator');
const {
  getCategories,
  getCategoryBySlug,
  createCategory,
  updateCategory,
  deleteCategory,
} = require('../controllers/categoryController');
const { authenticate, optionalAuth, authorize } = require('../middleware/auth');
const { uploadCategoryImage } = require('../middleware/upload');
const { handleValidation } = require('../middleware/validate');

const router = express.Router();

router.get('/', optionalAuth, getCategories);
router.get('/:slug', getCategoryBySlug);

router.post(
  '/',
  authenticate,
  authorize('admin'),
  uploadCategoryImage.single('image'),
  [body('name').trim().isLength({ min: 2 }).withMessage('Category name is required.')],
  handleValidation,
  createCategory
);

router.put(
  '/:id',
  authenticate,
  authorize('admin'),
  uploadCategoryImage.single('image'),
  updateCategory
);

router.delete('/:id', authenticate, authorize('admin'), deleteCategory);

module.exports = router;
