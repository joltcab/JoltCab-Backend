/**
 * Earnings Routes
 */

const earningsController = require('../controllers/earnings/calculateEarnings');
const detailedEarningsController = require('../controllers/earnings/calculateDetailedEarnings');
const authMiddleware = require('../middleware/auth');

module.exports = function(app) {
  app.route('/api/earnings/calculate')
    .post(authMiddleware.isAuthenticated, earningsController.calculateEarnings);

  app.route('/api/earnings/detailed')
    .post(authMiddleware.isAuthenticated, detailedEarningsController.calculateDetailedEarnings);
  
  console.log('✅ Earnings routes configured');
};
