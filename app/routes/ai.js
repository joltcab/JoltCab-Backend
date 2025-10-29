/**
 * Rutas de IA para JoltCab
 */

const aiController = require('../controllers/ai');
const aiMatchingController = require('../controllers/ai/aiDriverMatching');
const aiPricingController = require('../controllers/ai/aiDynamicPricing');
const aiChatbotController = require('../controllers/ai/aiSupportChatbot');
const authMiddleware = require('../middleware/auth');

module.exports = function(app) {
  
  // ==================== BASE44 PORTED ====================
  
  // AI Driver Matching
  if (aiMatchingController && aiMatchingController.matchDriver) {
    app.route('/api/ai/match-driver-advanced')
      .post(authMiddleware.isAuthenticated, aiMatchingController.matchDriver);
  }

  // AI Dynamic Pricing
  if (aiPricingController && aiPricingController.calculateDynamicPrice) {
    app.route('/api/ai/dynamic-pricing-advanced')
      .post(authMiddleware.isAuthenticated, aiPricingController.calculateDynamicPrice);
  }

  // AI Support Chatbot
  if (aiChatbotController && aiChatbotController.chatWithSupport) {
    app.route('/api/ai/chatbot')
      .post(authMiddleware.isAuthenticated, aiChatbotController.chatWithSupport);
  }

  // ==================== ORIGINAL ROUTES ====================
  
  // Precios dinámicos (ruta original)
  if (aiController && aiController.calculateDynamicPrice) {
    app.post('/api/ai/pricing/calculate', aiController.calculateDynamicPrice);
  }
  
  /**
   * Calcular precio dinámico (ruta detallada)
   * Body: { basePrice, pickupLocation, destinationLocation, pickupLatitude, pickupLongitude }
   */
  app.post('/api/ai/pricing/calculate', aiController.calculateDynamicPrice);
  
  /**
   * Explicar precio al usuario
   * Body: { pricingResult, language }
   */
  app.post('/api/ai/pricing/explain', aiController.explainPrice);
  
  /**
   * Predecir demanda futura
   */
  app.post('/api/ai/pricing/predict-demand', aiController.predictDemand);
  
  // ============================================
  // ASIGNACIÓN INTELIGENTE DE CONDUCTORES
  // ============================================
  
  /**
   * Encontrar mejor conductor con IA (ruta simplificada documentada)
   * Body: { pickupLocation, availableDrivers, userPreferences }
   */
  app.post('/api/ai/match-driver', aiController.findBestDriver);
  
  /**
   * Encontrar mejor conductor con IA (ruta detallada)
   * Body: { pickupLatitude, pickupLongitude, destinationLatitude, destinationLongitude, userId, priority }
   */
  app.post('/api/ai/matching/find-driver', aiController.findBestDriver);
  
  // ============================================
  // CHATBOT DE SOPORTE
  // ============================================
  
  /**
   * Chat con soporte IA (ruta simplificada documentada)
   * Body: { message, language, userRole, conversationHistory }
   */
  app.post('/api/ai/support-chat', aiController.supportChat);
  
  /**
   * Chat con soporte IA (ruta detallada)
   * Body: { message, sessionId, userRole, language, history }
   */
  app.post('/api/ai/support/chat', aiController.supportChat);
  
  /**
   * Analizar sentimiento del mensaje
   * Body: { message }
   */
  app.post('/api/ai/support/sentiment', aiController.analyzeSentiment);
  
  /**
   * Clasificar consulta de soporte
   * Body: { question }
   */
  app.post('/api/ai/support/classify', aiController.classifyQuery);
  
  // ============================================
  // UTILIDADES Y TEST
  // ============================================
  
  /**
   * Test de configuración de IA
   */
  app.get('/api/ai/test', aiController.test);
  
  /**
   * Obtener estadísticas de uso de IA
   */
  app.get('/api/ai/stats', aiController.getStats);

  console.log('✅ Rutas de IA configuradas');
};
