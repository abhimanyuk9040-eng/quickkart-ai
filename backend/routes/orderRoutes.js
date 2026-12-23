const express = require('express');
const { body } = require('express-validator');
const {
  createOrder,
  getOrders,
  getOrderById,
  updateOrderStatus,
  assignDeliveryPartner,
} = require('../controllers/orderController');
const { authenticate, authorize } = require('../middleware/auth');
const { handleValidation } = require('../middleware/validate');

const router = express.Router();
router.use(authenticate);

router.post(
  '/',
  [body('address_id').isInt({ min: 1 }).withMessage('Please select a delivery address.')],
  handleValidation,
  createOrder
);
router.get('/', getOrders);
router.get('/:id', getOrderById);
router.put('/:id/status', updateOrderStatus);
router.put('/:id/assign', authorize('admin'), assignDeliveryPartner);

module.exports = router;
