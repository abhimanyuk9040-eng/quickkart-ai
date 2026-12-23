const express = require('express');
const {
  getPartnerProfile,
  updatePartnerProfile,
  toggleAvailability,
  getDeliveryOrders,
  updateDeliveryStatus,
} = require('../controllers/deliveryController');
const { authenticate, authorize } = require('../middleware/auth');

const router = express.Router();

router.use(authenticate, authorize('delivery_partner'));

router.get('/profile', getPartnerProfile);
router.put('/profile', updatePartnerProfile);
router.put('/availability', toggleAvailability);
router.get('/orders', getDeliveryOrders);
router.put('/orders/:id/status', updateDeliveryStatus);

module.exports = router;
