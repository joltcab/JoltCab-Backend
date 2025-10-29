/**
 * Earnings Routes
 */

const earningsController = require('../controllers/earnings/calculateEarnings');
const authMiddleware = require('../middleware/auth');

module.exports = function(app) {
  app.route('/api/earnings/calculate')
    .post(authMiddleware.isAuthenticated, earningsController.calculateEarnings);
  
  console.log('✅ Earnings routes configured');
};
