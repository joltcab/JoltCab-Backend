/**
 * Precios Dinámicos con IA para JoltCab
 * Analiza demanda, tráfico, eventos y clima para optimizar precios
 */

const aiClient = require('./ai-client');
const moment = require('moment-timezone');

/**
 * Prompt del sistema para análisis de precios
 */
const PRICING_SYSTEM_PROMPT = `Eres un experto en precios dinámicos para servicios de transporte.
Analiza los siguientes factores y recomienda un multiplicador de precio (surge pricing):

REGLAS:
- Multiplicador mínimo: 1.0x (precio normal)
- Multiplicador máximo: 3.0x (demanda extrema)
- Considera: demanda actual, tráfico, eventos, clima, hora del día
- Explica tu razonamiento de forma clara

RESPONDE EN JSON con esta estructura exacta:
{
  "multiplier": 1.5,
  "reason": "Explicación breve",
  "confidence": 0.85,
  "factors": {
    "demand": "high/medium/low",
    "traffic": "heavy/moderate/light",
    "events": "yes/no",
    "weather": "bad/good",
    "timeOfDay": "peak/normal/offPeak"
  },
  "userMessage": "Mensaje amigable para el usuario explicando el precio"
}`;

/**
 * Analizar y calcular precio dinámico
 */
async function calculateDynamicPrice(params) {
  try {
    const {
      basePrice,
      pickupLocation,
      destinationLocation,
      currentTime = new Date(),
      availableDrivers = 10,
      activeTrips = 5,
      weatherCondition = 'good',
      trafficLevel = 'moderate',
      nearbyEvents = []
    } = params;

    // Preparar contexto para la IA
    const context = buildPricingContext({
      currentTime,
      availableDrivers,
      activeTrips,
      weatherCondition,
      trafficLevel,
      nearbyEvents,
      pickupLocation,
      destinationLocation
    });

    // Consultar IA
    const aiResponse = await aiClient.chatCompletionJSON([
      { role: 'system', content: PRICING_SYSTEM_PROMPT },
      { role: 'user', content: context }
    ], {
      model: aiClient.MODELS.GPT_5_MINI,
      temperature: 0.3 // Baja temperatura para respuestas consistentes
    });

    if (!aiResponse.success || !aiResponse.data) {
      // Fallback a cálculo simple
      return calculateSimplePricing(params);
    }

    const pricing = aiResponse.data;
    
    // Validar y ajustar multiplicador
    let multiplier = Math.max(1.0, Math.min(3.0, pricing.multiplier));
    
    const finalPrice = (basePrice * multiplier).toFixed(2);

    return {
      success: true,
      basePrice: parseFloat(basePrice),
      multiplier: multiplier,
      finalPrice: parseFloat(finalPrice),
      reason: pricing.reason,
      userMessage: pricing.userMessage || `El precio es ${multiplier}x debido a la demanda actual.`,
      confidence: pricing.confidence || 0.7,
      factors: pricing.factors || {},
      aiGenerated: true,
      timestamp: new Date(),
      usage: aiClient.getUsageStats(aiResponse.usage)
    };

  } catch (error) {
    console.error('Error en calculateDynamicPrice:', error);
    return calculateSimplePricing(params);
  }
}

/**
 * Construir contexto detallado para la IA
 */
function buildPricingContext(data) {
  const {
    currentTime,
    availableDrivers,
    activeTrips,
    weatherCondition,
    trafficLevel,
    nearbyEvents,
    pickupLocation,
    destinationLocation
  } = data;

  const timeStr = moment(currentTime).format('dddd, MMMM Do YYYY, h:mm a');
  const dayOfWeek = moment(currentTime).format('dddd');
  const hour = moment(currentTime).hour();
  
  let timeCategory = 'normal';
  if (hour >= 7 && hour <= 9) timeCategory = 'morning_peak';
  else if (hour >= 17 && hour <= 19) timeCategory = 'evening_peak';
  else if (hour >= 22 || hour <= 5) timeCategory = 'late_night';

  const demandRatio = activeTrips / Math.max(availableDrivers, 1);
  let demandLevel = 'low';
  if (demandRatio > 0.8) demandLevel = 'high';
  else if (demandRatio > 0.5) demandLevel = 'medium';

  const context = `
SITUACIÓN ACTUAL:
- Fecha/Hora: ${timeStr}
- Día de la semana: ${dayOfWeek}
- Categoría de hora: ${timeCategory}

DEMANDA:
- Conductores disponibles: ${availableDrivers}
- Viajes activos: ${activeTrips}
- Ratio demanda: ${demandRatio.toFixed(2)} (${demandLevel})

CONDICIONES:
- Clima: ${weatherCondition}
- Tráfico: ${trafficLevel}
- Eventos cercanos: ${nearbyEvents.length > 0 ? nearbyEvents.join(', ') : 'ninguno'}

UBICACIONES:
- Origen: ${pickupLocation || 'desconocido'}
- Destino: ${destinationLocation || 'desconocido'}

¿Qué multiplicador de precio recomiendas y por qué?
`;

  return context;
}

/**
 * Cálculo simple como fallback
 */
function calculateSimplePricing(params) {
  const {
    basePrice,
    availableDrivers = 10,
    activeTrips = 5
  } = params;

  // Cálculo simple basado en ratio demanda/oferta
  const demandRatio = activeTrips / Math.max(availableDrivers, 1);
  let multiplier = 1.0;
  
  if (demandRatio > 0.9) multiplier = 2.0;
  else if (demandRatio > 0.7) multiplier = 1.5;
  else if (demandRatio > 0.5) multiplier = 1.2;

  const finalPrice = (basePrice * multiplier).toFixed(2);

  return {
    success: true,
    basePrice: parseFloat(basePrice),
    multiplier: multiplier,
    finalPrice: parseFloat(finalPrice),
    reason: 'Cálculo basado en demanda vs disponibilidad',
    userMessage: multiplier > 1.0 
      ? `Precio ${multiplier}x debido a alta demanda. Espera 15 min para precio normal.`
      : 'Precio normal',
    confidence: 0.6,
    factors: { demand: demandRatio > 0.7 ? 'high' : 'medium' },
    aiGenerated: false,
    timestamp: new Date()
  };
}

/**
 * Explicar precio al usuario de forma amigable
 */
async function explainPriceToUser(pricingResult, language = 'es') {
  try {
    const prompt = `
Explica este precio de forma amigable y breve (máx 2 líneas):
- Precio base: $${pricingResult.basePrice}
- Multiplicador: ${pricingResult.multiplier}x
- Precio final: $${pricingResult.finalPrice}
- Razón: ${pricingResult.reason}

Idioma: ${language === 'es' ? 'español' : 'english'}
`;

    const response = await aiClient.chatCompletion([
      { role: 'system', content: 'Eres un asistente amigable que explica precios de taxi.' },
      { role: 'user', content: prompt }
    ], {
      model: aiClient.MODELS.GPT_5_MINI,
      temperature: 0.7
    });

    if (response.success) {
      return response.content;
    }

    return pricingResult.userMessage;

  } catch (error) {
    console.error('Error explicando precio:', error);
    return pricingResult.userMessage;
  }
}

/**
 * Predecir demanda futura (próxima hora)
 */
async function predictDemand(historicalData) {
  try {
    const context = `
Basándote en estos datos históricos de viajes, predice la demanda para la próxima hora:

${historicalData.slice(0, 10).map((d, i) => 
  `- Hace ${i+1}h: ${d.trips} viajes, ${d.drivers} conductores`
).join('\n')}

Responde en JSON:
{
  "predictedTrips": 15,
  "confidence": 0.8,
  "trend": "increasing/stable/decreasing",
  "recommendation": "Tu recomendación"
}
`;

    const response = await aiClient.chatCompletionJSON([
      { role: 'system', content: 'Eres un experto en análisis de demanda de transporte.' },
      { role: 'user', content: context }
    ], {
      model: aiClient.MODELS.GPT_5_MINI
    });

    if (response.success && response.data) {
      return {
        success: true,
        ...response.data,
        timestamp: new Date()
      };
    }

    return { success: false, error: 'No se pudo predecir demanda' };

  } catch (error) {
    console.error('Error prediciendo demanda:', error);
    return { success: false, error: error.message };
  }
}

module.exports = {
  calculateDynamicPrice,
  explainPriceToUser,
  predictDemand,
  buildPricingContext
};
