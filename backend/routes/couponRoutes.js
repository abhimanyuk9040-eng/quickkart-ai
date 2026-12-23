const express = require('express');
const { body } = require('express-validator');
const {
  getPublicCoupons,
  getAllCoupons,
  createCoupon,
  updateCoupon,
  deleteCoupon,
} = require('../controllers/couponController');
const { authenticate, authorize } = require('../middleware/auth');
const { handleValidation } = require('../middleware/validate');

const router = express.Router();

router.get('/', getPublicCoupons);
router.get('/all', authenticate, authorize('admin'), getAllCoupons);
router.post(
  '/',
  authenticate,
  authorize('admin'),
  [
    body('code').trim().isLength({ min: 3 }).withMessage('Coupon code must be at least 3 characters.'),
    body('discount_percent').isFloat({ gt: 0, max: 90 }).withMessage('Discount must be between 1% and 90%.'),
    body('expires_at').notEmpty().withMessage('Expiry date is required.'),
  ],
  handleValidation,
  createCoupon
);
router.put('/:id', authenticate, authorize('admin'), updateCoupon);
router.delete('/:id', authenticate, authorize('admin'), deleteCoupon);

module.exports = router;
