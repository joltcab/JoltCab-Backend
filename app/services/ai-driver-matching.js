/**
 * Asignación Inteligente de Conductores con IA
 * Optimiza matching conductor-pasajero usando múltiples factores
 */

const aiClient = require('./ai-client');
const geolib = require('geolib');

/**
 * Encontrar el mejor conductor para un viaje
 */
async function findBestDriver(tripRequest, availableDrivers) {
  try {
    const {
      pickupLatitude,
      pickupLongitude,
      destinationLatitude,
      destinationLongitude,
      userRating = 0,
      priority = 'normal' // normal, urgent, premium
    } = tripRequest;

    if (!availableDrivers || availableDrivers.length === 0) {
      return {
        success: false,
        error: 'No hay conductores disponibles'
      };
    }

    // 1. Normalizar formato de conductores (soportar formato de BD y formato simplificado)
    const normalizedDrivers = availableDrivers.map(driver => {
      // Extraer lat/lng del formato de BD o formato simplificado
      let lat = driver.latitude || driver.lat;
      let lng = driver.longitude || driver.lng;
      
      if (!lat && driver.location) {
        lat = driver.location.lat || driver.location.latitude;
        lng = driver.location.lng || driver.location.longitude;
      }

      return {
        ...driver,
        latitude: lat,
        longitude: lng,
        is_available: driver.is_available !== undefined ? driver.is_available : true,
        in_trip: driver.in_trip !== undefined ? driver.in_trip : false,
        overall_rating: driver.overall_rating || driver.rating || 0,
        completed_trip_count: driver.completed_trip_count || driver.completedTrips || 0,
        vehicle_type: driver.vehicle_type || driver.vehicleType || 'standard'
      };
    });

    // 2. Filtrar conductores elegibles y calcular datos básicos
    const eligibleDrivers = normalizedDrivers
      .filter(d => d.is_available && !d.in_trip && d.latitude && d.longitude)
      .map(driver => {
        const distance = geolib.getDistance(
          { latitude: pickupLatitude, longitude: pickupLongitude },
          { latitude: driver.latitude, longitude: driver.longitude }
        );

        return {
          ...driver,
          distance: distance, // metros
          distanceKm: (distance / 1000).toFixed(2),
          eta: calculateETA(distance)
        };
      })
      .filter(d => d.distance < 10000); // Máximo 10km de distancia

    if (eligibleDrivers.length === 0) {
      return {
        success: false,
        error: 'No hay conductores cerca (radio 10km)'
      };
    }

    // 2. Si solo hay 1 conductor, asignarlo directamente
    if (eligibleDrivers.length === 1) {
      return {
        success: true,
        driver: eligibleDrivers[0],
        reason: 'Único conductor disponible',
        confidence: 1.0,
        aiGenerated: false
      };
    }

    // 3. Si hay muchos conductores (>5), usar IA para decisión inteligente
    if (eligibleDrivers.length > 2) {
      const aiMatch = await aiIntelligentMatch(tripRequest, eligibleDrivers);
      if (aiMatch.success) {
        return aiMatch;
      }
    }

    // 4. Fallback: usar algoritmo simple basado en score
    return simpleMatchingAlgorithm(tripRequest, eligibleDrivers);

  } catch (error) {
    console.error('Error en findBestDriver:', error);
    return {
      success: false,
      error: error.message
    };
  }
}

/**
 * Matching inteligente con IA
 */
async function aiIntelligentMatch(tripRequest, drivers) {
  try {
    // Seleccionar top 5 conductores por distancia para análisis IA
    const topDrivers = drivers
      .sort((a, b) => a.distance - b.distance)
      .slice(0, 5)
      .map((d, index) => ({
        id: index + 1, // ID temporal para la IA
        realId: d._id || d.id,
        distance: d.distanceKm + ' km',
        eta: d.eta + ' min',
        rating: (d.overall_rating || 0).toFixed(1),
        completedTrips: d.completed_trip_count || 0,
        acceptanceRate: ((d.acceptance_rate || 80)).toFixed(0) + '%',
        vehicleType: d.vehicle_type || 'standard'
      }));

    const context = `
SOLICITUD DE VIAJE:
- Prioridad: ${tripRequest.priority || 'normal'}
- Rating usuario: ${(tripRequest.userRating || 0).toFixed(1)}/5.0

CONDUCTORES DISPONIBLES:
${topDrivers.map(d => `
Conductor ${d.id}:
- Distancia: ${d.distance}
- ETA: ${d.eta}
- Rating: ${d.rating}/5.0
- Viajes completados: ${d.completedTrips}
- Tasa aceptación: ${d.acceptanceRate}
- Tipo vehículo: ${d.vehicleType}
`).join('\n')}

Selecciona el MEJOR conductor considerando:
1. Distancia al usuario (importante)
2. Rating del conductor (muy importante)
3. Experiencia (viajes completados)
4. Tasa de aceptación
5. Prioridad del viaje

Responde en JSON:
{
  "selectedDriverId": 1,
  "reason": "Explicación breve de por qué es el mejor",
  "confidence": 0.85,
  "alternatives": [2, 3]
}`;

    const response = await aiClient.chatCompletionJSON([
      { role: 'system', content: 'Eres un experto en optimización de asignación de conductores para ride-sharing.' },
      { role: 'user', content: context }
    ], {
      model: aiClient.MODELS.GPT_5_MINI,
      temperature: 0.3
    });

    if (!response.success || !response.data) {
      return { success: false };
    }

    const selection = response.data;
    const selectedIndex = selection.selectedDriverId - 1;
    
    if (selectedIndex < 0 || selectedIndex >= topDrivers.length) {
      return { success: false };
    }

    const selectedDriver = drivers.find(d => 
      (d._id && d._id.toString() === topDrivers[selectedIndex].realId.toString()) ||
      (d.id && d.id.toString() === topDrivers[selectedIndex].realId.toString())
    );

    if (!selectedDriver) {
      return { success: false };
    }

    return {
      success: true,
      driver: selectedDriver,
      reason: selection.reason,
      confidence: selection.confidence || 0.75,
      alternatives: selection.alternatives || [],
      aiGenerated: true,
      usage: aiClient.getUsageStats(response.usage)
    };

  } catch (error) {
    console.error('Error en aiIntelligentMatch:', error);
    return { success: false };
  }
}

/**
 * Algoritmo simple basado en scoring
 */
function simpleMatchingAlgorithm(tripRequest, drivers) {
  const scoredDrivers = drivers.map(driver => {
    let score = 0;

    // Factor 1: Distancia (50% del score)
    const maxDistance = 10000; // 10km
    const distanceScore = (1 - (driver.distance / maxDistance)) * 50;
    score += distanceScore;

    // Factor 2: Rating (30% del score)
    const ratingScore = ((driver.overall_rating || 3) / 5) * 30;
    score += ratingScore;

    // Factor 3: Experiencia (10% del score)
    const experienceScore = Math.min((driver.completed_trip_count || 0) / 100, 1) * 10;
    score += experienceScore;

    // Factor 4: Tasa de aceptación (10% del score)
    const acceptanceScore = ((driver.acceptance_rate || 80) / 100) * 10;
    score += acceptanceScore;

    return {
      ...driver,
      score: score.toFixed(2)
    };
  });

  // Ordenar por score y seleccionar el mejor
  scoredDrivers.sort((a, b) => parseFloat(b.score) - parseFloat(a.score));
  const bestDriver = scoredDrivers[0];

  return {
    success: true,
    driver: bestDriver,
    reason: `Score: ${bestDriver.score}/100 (distancia ${bestDriver.distanceKm}km, rating ${(bestDriver.overall_rating || 0).toFixed(1)})`,
    confidence: 0.7,
    aiGenerated: false
  };
}

/**
 * Calcular ETA aproximado
 */
function calculateETA(distanceMeters) {
  // Asume velocidad promedio de 30 km/h en ciudad
  const speedKmh = 30;
  const distanceKm = distanceMeters / 1000;
  const hours = distanceKm / speedKmh;
  const minutes = Math.ceil(hours * 60);
  return Math.max(1, minutes); // Mínimo 1 minuto
}

/**
 * Optimizar ruta con IA
 */
async function optimizeRoute(waypoints) {
  try {
    if (waypoints.length < 3) {
      return {
        success: true,
        optimizedOrder: waypoints.map((_, i) => i),
        reason: 'Ruta simple, no requiere optimización'
      };
    }

    const context = `
Tengo que visitar estos ${waypoints.length} puntos:
${waypoints.map((w, i) => `${i + 1}. ${w.address || w.name} (${w.latitude}, ${w.longitude})`).join('\n')}

¿Cuál es el orden óptimo para minimizar distancia y tiempo?

Responde en JSON:
{
  "optimizedOrder": [1, 3, 2, 4],
  "reason": "Explicación breve",
  "estimatedSavings": "15 minutos ahorrados"
}`;

    const response = await aiClient.chatCompletionJSON([
      { role: 'system', content: 'Eres un experto en optimización de rutas logísticas.' },
      { role: 'user', content: context }
    ], {
      model: aiClient.MODELS.GPT_5_MINI
    });

    if (response.success && response.data) {
      return {
        success: true,
        ...response.data
      };
    }

    return {
      success: true,
      optimizedOrder: waypoints.map((_, i) => i),
      reason: 'Orden original'
    };

  } catch (error) {
    console.error('Error optimizando ruta:', error);
    return {
      success: false,
      error: error.message
    };
  }
}

module.exports = {
  findBestDriver,
  optimizeRoute,
  calculateETA
};
