/**
 * Dashboard Routes
 */

const dashboard = require('../controllers/dashboard');

module.exports = function(app) {
  
  // ==================== USUARIO ====================
  
  // Solicitar viaje por WhatsApp (sin app)
  app.route('/trip/request/whatsapp').post(dashboard.requestViaWhatsApp);
  
  // Estadísticas del usuario
  app.route('/user/stats').post(dashboard.getUserStats);
  
  // ==================== CONDUCTOR ====================
  
  // Ver viajes disponibles
  app.route('/driver/available-trips').post(dashboard.getAvailableTrips);
  
  // Ver mis ofertas
  app.route('/driver/my-offers').post(dashboard.getMyOffers);
  
  // Estadísticas del conductor
  app.route('/driver/stats').post(dashboard.getDriverStats);

  console.log('✅ Dashboard routes configured');
};
