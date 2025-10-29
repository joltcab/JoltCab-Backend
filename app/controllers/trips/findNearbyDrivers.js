/**
 * Find Nearby Drivers Controller
 * Portado de Base44: findNearbyDrivers.js
 * 
 * Encuentra conductores cercanos disponibles usando geolocalización
 * Filtra por:
 * - Tipo de servicio
 * - Distancia máxima
 * - Rating mínimo
 * - Estado online
 */

const mongoose = require('mongoose');
const geolib = require('geolib');

/**
 * Encontrar drivers cercanos
 * POST /api/trips/find-nearby-drivers
 */
exports.findNearbyDrivers = async (req, res) => {
  try {
    const {
      pickup_lat,
      pickup_lng,
      service_type_id = null,
      max_distance_km = 10,
      min_rating = 3.0,
      limit = 20
    } = req.body;

    console.log('🔍 [FindNearbyDrivers] Searching for drivers near:', {
      pickup_lat,
      pickup_lng,
      max_distance_km,
      service_type_id
    });

    // Validación
    if (!pickup_lat || !pickup_lng) {
      return res.status(400).json({
        success: false,
        error: 'Missing coordinates'
      });
    }

    // 1. Construir query para drivers online
    const Provider = mongoose.model('provider');
    let query = {
      is_online: true,
      status: 'approved' // Solo drivers aprobados
    };

    // Filtrar por tipo de servicio si se especifica
    if (service_type_id) {
      query.service_type = service_type_id;
    }

    const onlineDrivers = await Provider.find(query)
      .populate('service_type')
      .populate('user');

    console.log('👥 [FindNearbyDrivers] Online drivers found:', onlineDrivers.length);

    // 2. Filtrar por distancia y rating
    const nearbyDrivers = [];

    for (const driver of onlineDrivers) {
      // Verificar que tenga ubicación actual
      if (!driver.current_location || !driver.current_location.coordinates) {
        continue;
      }

      const [driver_lng, driver_lat] = driver.current_location.coordinates;

      // Verificar rating mínimo
      if (driver.rating < min_rating) {
        continue;
      }

      // Calcular distancia usando geolib
      const distance = geolib.getDistance(
        { latitude: pickup_lat, longitude: pickup_lng },
        { latitude: driver_lat, longitude: driver_lng }
      );

      const distance_km = distance / 1000; // Convertir a km

      // Si está dentro del radio
      if (distance_km <= max_distance_km) {
        // Calcular ETA (velocidad promedio 30 km/h en ciudad)
        const eta_minutes = (distance_km / 30) * 60;

        nearbyDrivers.push({
          driver_id: driver._id,
          driver_email: driver.email,
          driver_name: driver.name || driver.email.split('@')[0],
          driver_phone: driver.phone,
          service_type_id: driver.service_type?._id,
          service_type_name: driver.service_type?.name,
          current_lat: driver_lat,
          current_lng: driver_lng,
          distance_km: Math.round(distance_km * 100) / 100,
          eta_minutes: Math.round(eta_minutes),
          rating: driver.rating,
          total_trips: driver.total_trips || 0,
          vehicle: {
            make: driver.vehicle_make,
            model: driver.vehicle_model,
            year: driver.vehicle_year,
            color: driver.vehicle_color,
            plate: driver.vehicle_plate,
            seats: driver.vehicle_seats
          },
          profile_picture: driver.user?.picture || null
        });
      }
    }

    console.log('📍 [FindNearbyDrivers] Nearby drivers found:', nearbyDrivers.length);

    // 3. Ordenar por distancia (más cercano primero)
    nearbyDrivers.sort((a, b) => a.distance_km - b.distance_km);

    // 4. Limitar resultados
    const limitedDrivers = nearbyDrivers.slice(0, limit);

    // 5. Calcular estadísticas
    const avgDistance = limitedDrivers.length > 0
      ? limitedDrivers.reduce((sum, d) => sum + d.distance_km, 0) / limitedDrivers.length
      : 0;

    const avgETA = limitedDrivers.length > 0
      ? limitedDrivers.reduce((sum, d) => sum + d.eta_minutes, 0) / limitedDrivers.length
      : 0;

    const avgRating = limitedDrivers.length > 0
      ? limitedDrivers.reduce((sum, d) => sum + d.rating, 0) / limitedDrivers.length
      : 0;

    console.log('✅ [FindNearbyDrivers] Returning', limitedDrivers.length, 'drivers');

    return res.json({
      success: true,
      drivers: limitedDrivers,
      total_found: nearbyDrivers.length,
      returned: limitedDrivers.length,
      statistics: {
        average_distance_km: Math.round(avgDistance * 100) / 100,
        average_eta_minutes: Math.round(avgETA),
        average_rating: Math.round(avgRating * 10) / 10,
        closest_driver_distance_km: limitedDrivers[0]?.distance_km || null,
        closest_driver_eta_minutes: limitedDrivers[0]?.eta_minutes || null
      },
      search_params: {
        pickup_lat,
        pickup_lng,
        max_distance_km,
        min_rating,
        service_type_id
      }
    });

  } catch (error) {
    console.error('❌ Find nearby drivers error:', error);
    return res.status(500).json({
      success: false,
      error: error.message || 'Failed to find nearby drivers'
    });
  }
};

/**
 * Obtener drivers disponibles (simplificado)
 * GET /api/trips/available-drivers
 */
exports.getAvailableDrivers = async (req, res) => {
  try {
    const { service_type_id } = req.query;

    const Provider = mongoose.model('provider');
    let query = {
      is_online: true,
      status: 'approved'
    };

    if (service_type_id) {
      query.service_type = service_type_id;
    }

    const drivers = await Provider.find(query)
      .select('name email phone rating total_trips vehicle_make vehicle_model vehicle_color')
      .populate('service_type', 'name')
      .limit(50);

    return res.json({
      success: true,
      count: drivers.length,
      drivers: drivers.map(d => ({
        id: d._id,
        name: d.name,
        email: d.email,
        phone: d.phone,
        rating: d.rating,
        total_trips: d.total_trips || 0,
        service_type: d.service_type?.name,
        vehicle: `${d.vehicle_color} ${d.vehicle_make} ${d.vehicle_model}`
      }))
    });

  } catch (error) {
    console.error('❌ Get available drivers error:', error);
    return res.status(500).json({
      success: false,
      error: error.message
    });
  }
};
