/**
 * Maps Routes - Proxy para Google Maps API
 */

const maps = require('../controllers/maps');
const geocodeController = require('../controllers/maps/geocodeAddress');

module.exports = function(app) {
  
  // ==================== BASE44 PORTED ====================
  
  // Geocode address (Base44)
  app.route('/api/maps/geocode-address')
    .post(geocodeController.geocodeAddress);

  // ==================== ORIGINAL ROUTES ====================
  
  // Autocompletado de direcciones
  app.route('/maps/autocomplete').post(maps.autocomplete);
  
  // Detalles de un lugar
  app.route('/maps/place-details').post(maps.placeDetails);
  
  // Geocoding (dirección → coordenadas)
  app.route('/maps/geocode').post(maps.geocode);
  
  // Reverse Geocoding (coordenadas → dirección)
  app.route('/maps/reverse-geocode').post(maps.reverseGeocode);
  
  // Calcular ruta
  app.route('/maps/directions').post(maps.directions);
  
  // Matriz de distancias
  app.route('/maps/distance-matrix').post(maps.distanceMatrix);

  console.log('✅ Maps proxy routes configured');
};
