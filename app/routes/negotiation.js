/**
 * Negotiation Routes - Sistema de Ofertas (InDrive Style)
 */

const negotiation = require('../controllers/negotiation');

module.exports = function(app) {
  
  // Crear viaje con precio negociable
  app.route('/trip/negotiable/create').post(negotiation.createNegotiableTrip);
  
  // Conductor hace una oferta
  app.route('/trip/offer/make').post(negotiation.makeOffer);
  
  // Usuario acepta una oferta
  app.route('/trip/offer/accept').post(negotiation.acceptOffer);
  
  // Obtener ofertas de un viaje
  app.route('/trip/offers').post(negotiation.getTripOffers);

  console.log('✅ Negotiation routes configured');
};
