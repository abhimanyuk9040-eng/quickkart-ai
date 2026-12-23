const express = require('express');
const { body } = require('express-validator');
const {
  getAddresses,
  createAddress,
  updateAddress,
  deleteAddress,
} = require('../controllers/addressController');
const { authenticate } = require('../middleware/auth');
const { handleValidation } = require('../middleware/validate');

const router = express.Router();

router.use(authenticate);
router.get('/', getAddresses);
router.post(
  '/',
  [
    body('recipient_name').trim().notEmpty().withMessage('Recipient name is required.'),
    body('phone').trim().notEmpty().withMessage('Phone number is required.'),
    body('address_line1').trim().notEmpty().withMessage('Address line is required.'),
    body('city').trim().notEmpty().withMessage('City is required.'),
    body('state').trim().notEmpty().withMessage('State is required.'),
    body('pincode').trim().isLength({ min: 5, max: 10 }).withMessage('Enter a valid pincode.'),
  ],
  handleValidation,
  createAddress
);
router.put('/:id', updateAddress);
router.delete('/:id', deleteAddress);

module.exports = router;
