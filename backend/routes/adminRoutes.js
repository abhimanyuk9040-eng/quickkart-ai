const express = require('express');
const {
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
} = require('../controllers/adminController');
const { authenticate, authorize } = require('../middleware/auth');

const router = express.Router();

router.use(authenticate, authorize('admin'));

router.get('/dashboard', getDashboard);
router.get('/customers', getCustomers);
router.put('/customers/:id/status', toggleCustomerStatus);
router.get('/delivery-partners', getDeliveryPartners);
router.post('/delivery-partners', createDeliveryPartner);
router.put('/delivery-partners/:id/status', togglePartnerActive);
router.get('/inventory', getInventory);
router.post('/inventory/adjust', adjustInventory);
router.get('/reports', getReports);
router.get('/settings', getSettings);
router.put('/settings', updateSettings);

module.exports = router;
