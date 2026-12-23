const express = require('express');
const {
  createPayment,
  verifyPayment,
  getAdminPayments,
} = require('../controllers/paymentController');
const { authenticate, authorize } = require('../middleware/auth');

const router = express.Router();
router.use(authenticate);

router.post('/create', createPayment);
router.post('/verify', verifyPayment);
router.get('/', authorize('admin'), getAdminPayments);

module.exports = router;
