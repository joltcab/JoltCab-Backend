/**
 * Admin Dashboard Routes - Base44 Integration
 */

const metricsController = require('../controllers/admin/dashboardMetrics');
const authMiddleware = require('../middleware/auth');

module.exports = function(app) {
  
  try {
    // Dashboard metrics agregado
    if (metricsController && typeof metricsController.getDashboardMetrics === 'function') {
      app.get('/api/admin/dashboard/metrics', authMiddleware.isAuthenticated, metricsController.getDashboardMetrics);
    }

    // IA stats detalladas
    if (metricsController && typeof metricsController.getIAStats === 'function') {
      app.get('/api/admin/dashboard/ia-stats', authMiddleware.isAuthenticated, metricsController.getIAStats);
    }

    // Verification stats
    if (metricsController && typeof metricsController.getVerificationStats === 'function') {
      app.get('/api/admin/dashboard/verification-stats', authMiddleware.isAuthenticated, metricsController.getVerificationStats);
    }

    // Payments stats
    if (metricsController && typeof metricsController.getPaymentsStats === 'function') {
      app.get('/api/admin/dashboard/payments-stats', authMiddleware.isAuthenticated, metricsController.getPaymentsStats);
    }
  } catch (e) {
    console.log('⚠️ Some admin dashboard routes skipped:', e.message);
  }

  console.log('✅ Admin Dashboard routes configured');
};
