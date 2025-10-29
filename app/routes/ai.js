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
  try {
    if (aiMatchingController && typeof aiMatchingController.matchDriver === 'function') {
      app.post('/api/ai/match-driver-advanced', authMiddleware.isAuthenticated, aiMatchingController.matchDriver);
      console.log('✅ AI Driver Matching route configured');
    }
  } catch (e) { console.log('⚠️ AI Driver Matching route skipped:', e.message); }

  // AI Dynamic Pricing
  try {
    if (aiPricingController && typeof aiPricingController.calculateDynamicPrice === 'function') {
      app.post('/api/ai/dynamic-pricing-advanced', authMiddleware.isAuthenticated, aiPricingController.calculateDynamicPrice);
      console.log('✅ AI Dynamic Pricing route configured');
    }
  } catch (e) { console.log('⚠️ AI Dynamic Pricing route skipped:', e.message); }

  // AI Support Chatbot
  try {
    if (aiChatbotController && typeof aiChatbotController.chatWithSupport === 'function') {
      app.post('/api/ai/chatbot', authMiddleware.isAuthenticated, aiChatbotController.chatWithSupport);
      console.log('✅ AI Chatbot route configured');
    }
  } catch (e) { console.log('⚠️ AI Chatbot route skipped:', e.message); }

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
