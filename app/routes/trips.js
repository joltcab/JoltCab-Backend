/**
 * Trips Routes
 * Rutas de viajes portadas de Base44
 */

const fareController = require('../controllers/trips/calculateFare');
const authMiddleware = require('../middleware/auth');

module.exports = function(app) {
  
  // Calculate fare (completo)
  app.route('/api/trips/calculate-fare')
    .post(authMiddleware.isAuthenticated, fareController.calculateFare);

  // Estimate fare (simplificado)
  app.route('/api/trips/estimate-fare')
    .post(fareController.estimateFare);

  console.log('✅ Trips routes configured');
};
