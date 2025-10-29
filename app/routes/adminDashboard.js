/**
 * Admin Dashboard Routes - Base44 Integration
 */

const metricsController = require('../controllers/admin/dashboardMetrics');
const authMiddleware = require('../middleware/auth');

module.exports = function(app) {
  
  // Dashboard metrics agregado
  app.route('/api/admin/dashboard/metrics')
    .get(authMiddleware.isAuthenticated, metricsController.getDashboardMetrics);

  // IA stats detalladas
  app.route('/api/admin/dashboard/ia-stats')
    .get(authMiddleware.isAuthenticated, metricsController.getIAStats);

  // Verification stats
  app.route('/api/admin/dashboard/verification-stats')
    .get(authMiddleware.isAuthenticated, metricsController.getVerificationStats);

  // Payments stats
  app.route('/api/admin/dashboard/payments-stats')
    .get(authMiddleware.isAuthenticated, metricsController.getPaymentsStats);

  console.log('✅ Admin Dashboard routes configured');
};
