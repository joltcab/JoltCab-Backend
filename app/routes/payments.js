/**
 * Payments Routes
 * Rutas de pagos portadas de Base44
 */

const stripeController = require('../controllers/payments/stripePayment');
const refundController = require('../controllers/payments/stripeRefund');
const walletController = require('../controllers/payments/walletTransfer');
const authMiddleware = require('../middleware/auth');

module.exports = function(app) {
  
  // Create payment intent
  app.route('/api/payments/create-intent')
    .post(authMiddleware.isAuthenticated, stripeController.createPaymentIntent);

  // Confirm payment
  app.route('/api/payments/confirm')
    .post(authMiddleware.isAuthenticated, stripeController.confirmPayment);

  // Stripe webhook (no auth required)
  app.route('/api/payments/stripe-webhook')
    .post(stripeController.stripeWebhook);

  // Get payment methods
  app.route('/api/payments/payment-methods')
    .get(authMiddleware.isAuthenticated, stripeController.getPaymentMethods);

  // Process refund
  app.route('/api/payments/refund')
    .post(authMiddleware.isAuthenticated, refundController.processRefund);

  // Wallet transfer
  app.route('/api/payments/wallet-transfer')
    .post(authMiddleware.isAuthenticated, walletController.walletTransfer);

  console.log('✅ Payments routes configured');
};
