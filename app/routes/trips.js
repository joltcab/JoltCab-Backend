/**
 * Trips Routes
 * Rutas de viajes portadas de Base44
 */

const fareController = require('../controllers/trips/calculateFare');
const driversController = require('../controllers/trips/findNearbyDrivers');
const assignController = require('../controllers/trips/assignDriver');
const cancelController = require('../controllers/trips/cancelRide');
const rateController = require('../controllers/trips/rateRide');
const authMiddleware = require('../middleware/auth');

module.exports = function(app) {
  
  // Calculate fare (completo)
  app.route('/api/trips/calculate-fare')
    .post(authMiddleware.isAuthenticated, fareController.calculateFare);

  // Estimate fare (simplificado)
  app.route('/api/trips/estimate-fare')
    .post(fareController.estimateFare);

  // Find nearby drivers
  app.route('/api/trips/find-nearby-drivers')
    .post(driversController.findNearbyDrivers);

  // Get available drivers
  app.route('/api/trips/available-drivers')
    .get(driversController.getAvailableDrivers);

  // Assign driver automatically
  app.route('/api/trips/assign-driver')
    .post(authMiddleware.isAuthenticated, assignController.assignDriver);

  // Cancel ride
  app.route('/api/trips/cancel-ride')
    .post(authMiddleware.isAuthenticated, cancelController.cancelRide);

  // Rate ride
  app.route('/api/trips/rate-ride')
    .post(authMiddleware.isAuthenticated, rateController.rateRide);

  console.log('✅ Trips routes configured');
};
