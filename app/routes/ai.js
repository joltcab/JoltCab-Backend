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
  
  // Rutas originales - solo si el controlador existe
  if (aiController) {
    if (aiController.explainPrice) app.post('/api/ai/pricing/explain', aiController.explainPrice);
    if (aiController.predictDemand) app.post('/api/ai/pricing/predict-demand', aiController.predictDemand);
    if (aiController.findBestDriver) {
      app.post('/api/ai/match-driver', aiController.findBestDriver);
      app.post('/api/ai/matching/find-driver', aiController.findBestDriver);
    }
    if (aiController.supportChat) {
      app.post('/api/ai/support-chat', aiController.supportChat);
      app.post('/api/ai/support/chat', aiController.supportChat);
    }
    if (aiController.analyzeSentiment) app.post('/api/ai/support/sentiment', aiController.analyzeSentiment);
    if (aiController.classifyQuery) app.post('/api/ai/support/classify', aiController.classifyQuery);
    if (aiController.test) app.get('/api/ai/test', aiController.test);
    if (aiController.getStats) app.get('/api/ai/stats', aiController.getStats);
  }

  console.log('✅ Rutas de IA configuradas');
};
