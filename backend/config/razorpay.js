const Razorpay = require('razorpay');
const env = require('./env');

const isRazorpayConfigured = Boolean(
  env.RAZORPAY_KEY_ID &&
    env.RAZORPAY_KEY_SECRET &&
    !env.RAZORPAY_KEY_ID.includes('your_key_id')
);

const razorpayInstance = isRazorpayConfigured
  ? new Razorpay({
      key_id: env.RAZORPAY_KEY_ID,
      key_secret: env.RAZORPAY_KEY_SECRET,
    })
  : null;

module.exports = { razorpayInstance, isRazorpayConfigured };
