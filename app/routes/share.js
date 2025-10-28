/**
 * Share Routes - Compartir Viaje y Navegación
 */

const share = require('../controllers/share');

module.exports = function(app) {
  
  // Generar link para compartir
  app.route('/trip/share/generate').post(share.generateShareLink);
  
  // Compartir por SMS/WhatsApp
  app.route('/trip/share/message').post(share.shareViaMessage);
  
  // Vista pública de viaje compartido
  app.route('/share/trip/:trip_id').get(share.viewSharedTrip);
  
  // Desactivar compartir
  app.route('/trip/share/disable').post(share.disableSharing);
  
  // Abrir Waze
  app.route('/navigation/waze').post(share.openWaze);
  
  // Obtener opciones de navegación
  app.route('/navigation/options').post(share.getNavigationOptions);

  console.log('✅ Share and Navigation routes configured');
};
