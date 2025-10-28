/**
 * Diagnostics Routes - Para verificar configuración
 */

const diagnostics = require('../controllers/diagnostics');

module.exports = function(app) {
  
  // Verificar configuración de Google Maps
  app.route('/diagnostics/google-maps-config').get(diagnostics.checkGoogleMapsConfig);
  
  // Test de Google Maps API
  app.route('/diagnostics/test-google-maps').get(diagnostics.testGoogleMapsAPI);
  
  // Listar admin settings
  app.route('/diagnostics/admin-settings').get(diagnostics.listAdminSettings);

  console.log('✅ Diagnostics routes configured');
};
