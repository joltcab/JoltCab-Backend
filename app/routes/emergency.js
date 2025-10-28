/**
 * Emergency Routes
 */

const emergency = require('../controllers/emergency');

module.exports = function(app) {
  
  // Activar botón de pánico
  app.route('/emergency/panic').post(emergency.activatePanic);
  
  // Desactivar emergencia
  app.route('/emergency/deactivate').post(emergency.deactivatePanic);
  
  // Obtener estado de emergencia
  app.route('/emergency/status').post(emergency.getEmergencyStatus);
  
  // Generar link para compartir
  app.route('/emergency/share/:trip_id').get(emergency.getEmergencyShareLink);
  
  // Vista pública de tracking (para contactos)
  app.route('/emergency/track/:trip_id').get(emergency.trackEmergency);

  console.log('✅ Emergency routes configured');
};
