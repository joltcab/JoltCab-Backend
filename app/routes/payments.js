/**
 * Payments Routes
 * Rutas de pagos portadas de Base44
 */

const stripeController = require('../controllers/payments/stripePayment');
const refundController = require('../controllers/payments/stripeRefund');
const walletController = require('../controllers/payments/walletTransfer');
const processPaymentController = require('../controllers/payments/processPayment');
const payoutController = require('../controllers/payments/payoutDriver');
const bankTransferController = require('../controllers/payments/bankTransfer');
const transactionController = require('../controllers/payments/transactionHistory');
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

  // Process payment
  app.route('/api/payments/process')
    .post(authMiddleware.isAuthenticated, processPaymentController.processPayment);

  // Payout driver
  app.route('/api/payments/payout-driver')
    .post(authMiddleware.isAuthenticated, payoutController.payoutDriver);

  // Bank transfer
  app.route('/api/payments/bank-transfer')
    .post(authMiddleware.isAuthenticated, bankTransferController.requestBankTransfer)
    .get(authMiddleware.isAuthenticated, bankTransferController.getTransferHistory);

  // Transaction history
  app.route('/api/payments/transactions')
    .get(authMiddleware.isAuthenticated, transactionController.getTransactionHistory);
  
  app.route('/api/payments/transactions/:transaction_id')
    .get(authMiddleware.isAuthenticated, transactionController.getTransactionById);

  console.log('✅ Payments routes configured');
};
