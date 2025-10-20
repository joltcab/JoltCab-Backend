/**
 * Controlador de IA para JoltCab
 * Endpoints para precios dinámicos, asignación inteligente y soporte
 */

const aiPricing = require('../services/ai-dynamic-pricing');
const aiMatching = require('../services/ai-driver-matching');
const aiSupport = require('../services/ai-support-chatbot');
const mongoose = require('mongoose');

// Modelos
const User = mongoose.model('user');
const Provider = mongoose.model('provider');

/**
 * Calcular precio dinámico con IA
 * POST /api/ai/pricing/calculate
 */
exports.calculateDynamicPrice = async function(req, res) {
  try {
    const {
      basePrice,
      pickupLocation,
      dropoffLocation,
      destinationLocation,
      pickupLatitude,
      pickupLongitude,
      destinationLatitude,
      destinationLongitude,
      vehicleType,
      estimatedDistance,
      estimatedDuration
    } = req.body;

    // Calcular basePrice si no se proporciona
    let calculatedBasePrice = basePrice;
    if (!calculatedBasePrice && estimatedDistance) {
      // Cálculo simple: $2 base + $1.50 por km + $0.25 por minuto
      const distancePrice = estimatedDistance * 1.50;
      const timePrice = (estimatedDuration || 0) * 0.25;
      calculatedBasePrice = 2.0 + distancePrice + timePrice;
    } else if (!calculatedBasePrice) {
      return res.json({
        success: false,
        message: 'basePrice or estimatedDistance is required'
      });
    }

    // Obtener datos en tiempo real del sistema
    const availableDrivers = await Provider.countDocuments({
      is_available: true,
      in_trip: false
    });

    const activeTrips = await mongoose.model('trip').countDocuments({
      is_completed: 0,
      is_cancelled: 0
    });

    // Determinar ubicación de pickup
    let pickupLoc = pickupLocation;
    if (!pickupLoc && pickupLocation && pickupLocation.address) {
      pickupLoc = pickupLocation.address;
    } else if (!pickupLoc && pickupLatitude && pickupLongitude) {
      pickupLoc = `${pickupLatitude},${pickupLongitude}`;
    }

    // Determinar ubicación de dropoff
    let dropoffLoc = dropoffLocation || destinationLocation;
    if (!dropoffLoc && dropoffLocation && dropoffLocation.address) {
      dropoffLoc = dropoffLocation.address;
    } else if (!dropoffLoc && destinationLatitude && destinationLongitude) {
      dropoffLoc = `${destinationLatitude},${destinationLongitude}`;
    }

    const pricing = await aiPricing.calculateDynamicPrice({
      basePrice: parseFloat(calculatedBasePrice),
      pickupLocation: pickupLoc,
      destinationLocation: dropoffLoc,
      availableDrivers,
      activeTrips,
      currentTime: new Date(),
      weatherCondition: 'good', // TODO: integrar API de clima
      trafficLevel: 'moderate', // TODO: integrar API de tráfico
      nearbyEvents: [] // TODO: integrar API de eventos
    });

    res.json(pricing);

  } catch (error) {
    console.error('Error en calculateDynamicPrice:', error);
    res.json({
      success: false,
      error: error.message
    });
  }
};

/**
 * Explicar precio al usuario
 * POST /api/ai/pricing/explain
 */
exports.explainPrice = async function(req, res) {
  try {
    const { pricingResult, language = 'es' } = req.body;

    if (!pricingResult) {
      return res.json({
        success: false,
        message: 'pricingResult is required'
      });
    }

    const explanation = await aiPricing.explainPriceToUser(pricingResult, language);

    res.json({
      success: true,
      explanation
    });

  } catch (error) {
    console.error('Error en explainPrice:', error);
    res.json({
      success: false,
      error: error.message
    });
  }
};

/**
 * Predecir demanda futura
 * POST /api/ai/pricing/predict-demand
 */
exports.predictDemand = async function(req, res) {
  try {
    // Obtener datos históricos de las últimas 24 horas
    const Trip = mongoose.model('trip');
    const now = new Date();
    const historicalData = [];

    for (let i = 1; i <= 24; i++) {
      const hourAgo = new Date(now - i * 60 * 60 * 1000);
      const hourBefore = new Date(hourAgo - 60 * 60 * 1000);
      
      const trips = await Trip.countDocuments({
        created_time: {
          $gte: hourBefore,
          $lt: hourAgo
        }
      });

      const drivers = await Provider.countDocuments({
        is_available: true
      });

      historicalData.push({
        trips,
        drivers,
        hour: i
      });
    }

    const prediction = await aiPricing.predictDemand(historicalData);

    res.json(prediction);

  } catch (error) {
    console.error('Error en predictDemand:', error);
    res.json({
      success: false,
      error: error.message
    });
  }
};

/**
 * Encontrar mejor conductor con IA
 * POST /api/ai/matching/find-driver
 */
exports.findBestDriver = async function(req, res) {
  try {
    const {
      pickupLocation,
      pickupLatitude,
      pickupLongitude,
      destinationLatitude,
      destinationLongitude,
      userId,
      priority = 'normal',
      availableDrivers: providedDrivers,
      userPreferences
    } = req.body;

    // Extraer coordenadas de pickup
    let lat = pickupLatitude;
    let lng = pickupLongitude;
    
    if (!lat && pickupLocation) {
      lat = pickupLocation.lat;
      lng = pickupLocation.lng;
    }

    if (!lat || !lng) {
      return res.json({
        success: false,
        message: 'Pickup location is required'
      });
    }

    // Obtener rating del usuario
    let userRating = 0;
    if (userId) {
      const user = await User.findById(userId);
      userRating = user?.rating || 0;
    }

    // Usar conductores proporcionados o buscar en la base de datos
    let drivers = providedDrivers;
    if (!drivers || drivers.length === 0) {
      drivers = await Provider.find({
        is_available: true,
        in_trip: false
      }).lean();
    }

    const match = await aiMatching.findBestDriver({
      pickupLatitude: lat,
      pickupLongitude: lng,
      destinationLatitude,
      destinationLongitude,
      userRating,
      priority,
      userPreferences
    }, drivers);

    res.json(match);

  } catch (error) {
    console.error('Error en findBestDriver:', error);
    res.json({
      success: false,
      error: error.message
    });
  }
};

/**
 * Chatbot de soporte
 * POST /api/ai/support/chat
 */
exports.supportChat = async function(req, res) {
  try {
    const {
      message,
      sessionId,
      userRole = 'User',
      language = 'en',
      history,
      conversationHistory
    } = req.body;

    if (!message) {
      return res.json({
        success: false,
        message: 'Message is required'
      });
    }

    // Usar conversationHistory si se proporciona, sino usar history
    const chatHistory = conversationHistory || history || [];

    const response = await aiSupport.chatSupport(message, sessionId || 'default', {
      userRole,
      language,
      history: chatHistory
    });

    res.json(response);

  } catch (error) {
    console.error('Error en supportChat:', error);
    res.json({
      success: false,
      error: error.message
    });
  }
};

/**
 * Analizar sentimiento del mensaje
 * POST /api/ai/support/sentiment
 */
exports.analyzeSentiment = async function(req, res) {
  try {
    const { message } = req.body;

    if (!message) {
      return res.json({
        success: false,
        message: 'Message is required'
      });
    }

    const sentiment = await aiSupport.analyzeSentiment(message);

    res.json(sentiment);

  } catch (error) {
    console.error('Error en analyzeSentiment:', error);
    res.json({
      success: false,
      error: error.message
    });
  }
};

/**
 * Clasificar consulta de soporte
 * POST /api/ai/support/classify
 */
exports.classifyQuery = async function(req, res) {
  try {
    const { question } = req.body;

    if (!question) {
      return res.json({
        success: false,
        message: 'Question is required'
      });
    }

    const classification = await aiSupport.classifyQuery(question);

    res.json(classification);

  } catch (error) {
    console.error('Error en classifyQuery:', error);
    res.json({
      success: false,
      error: error.message
    });
  }
};

/**
 * Test endpoint - verificar configuración de IA
 * GET /api/ai/test
 */
exports.test = async function(req, res) {
  try {
    const aiClient = require('../services/ai-client');
    
    const testResponse = await aiClient.chatCompletion([
      { role: 'user', content: 'Di "JoltCab IA funcionando correctamente" en español' }
    ], {
      model: aiClient.MODELS.GPT_5_MINI
    });

    res.json({
      success: true,
      configured: testResponse.success,
      message: testResponse.content,
      model: testResponse.model,
      usage: testResponse.usage
    });

  } catch (error) {
    console.error('Error en AI test:', error);
    res.json({
      success: false,
      error: error.message
    });
  }
};

/**
 * Obtener estadísticas de uso de IA
 * GET /api/ai/stats
 */
exports.getStats = async function(req, res) {
  try {
    // TODO: Implementar tracking de uso en Redis o DB
    // Por ahora retornar stats mockeadas
    
    res.json({
      success: true,
      stats: {
        totalRequests: 0,
        pricingRequests: 0,
        matchingRequests: 0,
        supportRequests: 0,
        totalTokensUsed: 0,
        estimatedCost: '$0.00',
        period: '24h'
      },
      message: 'Stats tracking será implementado en próxima versión'
    });

  } catch (error) {
    console.error('Error en getStats:', error);
    res.json({
      success: false,
      error: error.message
    });
  }
};

module.exports = exports;
