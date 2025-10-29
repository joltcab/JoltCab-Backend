/**
 * Assign Driver Controller
 * Portado de Base44: assignDriver.js
 * 
 * Asigna conductor automáticamente a un viaje
 * Algoritmo de matching inteligente que considera:
 * - Distancia al pickup
 * - Rating del conductor
 * - Número de viajes completados
 * - Tiempo de espera (ETA)
 * - Preferencias del pasajero
 */

const mongoose = require('mongoose');
const driversController = require('./findNearbyDrivers');

/**
 * Asignar driver automáticamente
 * POST /api/trips/assign-driver
 */
exports.assignDriver = async (req, res) => {
  try {
    // Usuario debe estar autenticado
    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: 'Unauthorized'
      });
    }

    const {
      ride_id,
      prefer_closest = true, // Priorizar cercanía
      prefer_highest_rated = false, // Priorizar rating
      max_wait_time_minutes = 10 // Máximo tiempo de espera aceptable
    } = req.body;

    console.log('🎯 [AssignDriver] Assigning driver to ride:', ride_id);

    if (!ride_id) {
      return res.status(400).json({
        success: false,
        error: 'Ride ID required'
      });
    }

    // 1. Obtener información del viaje
    const Request = mongoose.model('request');
    const ride = await Request.findById(ride_id)
      .populate('user')
      .populate('service_type');

    if (!ride) {
      return res.status(404).json({
        success: false,
        error: 'Ride not found'
      });
    }

    // Verificar que el viaje está en estado solicitado
    if (ride.status !== 'requested' && ride.status !== 'pending') {
      return res.status(400).json({
        success: false,
        error: 'Ride must be in requested status',
        current_status: ride.status
      });
    }

    console.log('✅ [AssignDriver] Ride found, searching for drivers...');

    // 2. Encontrar conductores disponibles usando nuestra función
    const driversSearchBody = {
      pickup_lat: ride.s_latitude,
      pickup_lng: ride.s_longitude,
      service_type_id: ride.service_type._id,
      max_distance_km: 15,
      min_rating: 3.0,
      limit: 50
    };

    // Simular request para reutilizar función
    const mockReq = {
      body: driversSearchBody
    };
    
    const mockRes = {
      json: (data) => data,
      status: (code) => ({ json: (data) => data })
    };

    const driversResult = await driversController.findNearbyDrivers(mockReq, mockRes);
    const availableDrivers = driversResult.drivers || [];

    console.log('👥 [AssignDriver] Available drivers found:', availableDrivers.length);

    if (availableDrivers.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'No drivers available',
        message: 'Please try again in a few moments'
      });
    }

    // 3. Filtrar por tiempo de espera máximo
    const suitableDrivers = availableDrivers.filter(d =>
      d.eta_minutes <= max_wait_time_minutes
    );

    console.log('⏱️ [AssignDriver] Suitable drivers (within ETA):', suitableDrivers.length);

    if (suitableDrivers.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'No drivers available within acceptable wait time',
        closest_driver_eta: availableDrivers[0]?.eta_minutes
      });
    }

    // 4. Calcular score para cada conductor
    const scoredDrivers = suitableDrivers.map(driver => {
      let score = 0;

      // Factor distancia (40% del score)
      const distanceScore = Math.max(0, 100 - (driver.distance_km * 10));
      score += distanceScore * 0.4;

      // Factor rating (30% del score)
      const ratingScore = (driver.rating / 5) * 100;
      score += ratingScore * 0.3;

      // Factor experiencia (20% del score)
      const experienceScore = Math.min(100, driver.total_trips * 2);
      score += experienceScore * 0.2;

      // Factor tiempo de espera (10% del score)
      const waitTimeScore = Math.max(0, 100 - (driver.eta_minutes * 5));
      score += waitTimeScore * 0.1;

      // Ajustar según preferencias
      if (prefer_closest) {
        score += distanceScore * 0.2; // Bonus para cercanos
      }
      if (prefer_highest_rated) {
        score += ratingScore * 0.2; // Bonus para mejor rating
      }

      return {
        ...driver,
        match_score: Math.round(score)
      };
    });

    // 5. Ordenar por score
    scoredDrivers.sort((a, b) => b.match_score - a.match_score);

    // 6. Seleccionar mejor conductor
    const bestDriver = scoredDrivers[0];

    console.log('🏆 [AssignDriver] Best driver selected:', {
      email: bestDriver.driver_email,
      score: bestDriver.match_score,
      distance: bestDriver.distance_km,
      rating: bestDriver.rating
    });

    // 7. Asignar conductor al viaje
    const Provider = mongoose.model('provider');
    const provider = await Provider.findOne({ email: bestDriver.driver_email });

    if (!provider) {
      return res.status(404).json({
        success: false,
        error: 'Driver not found in database'
      });
    }

    ride.provider = provider._id;
    ride.status = 'accepted';
    ride.accepted_at = new Date();
    await ride.save();

    console.log('✅ [AssignDriver] Driver assigned to ride');

    // 8. Notificar al conductor
    try {
      const Notification = mongoose.model('notification');
      await Notification.create({
        user: provider.user,
        type: 'ride_request',
        title: '🚗 New Ride Request',
        message: `New ride from ${ride.pickup_location || 'pickup'} to ${ride.destination_location || 'destination'}`,
        data: {
          ride_id: ride._id,
          passenger_email: ride.user.email,
          pickup_location: ride.pickup_location
        },
        read: false
      });
      console.log('✅ [AssignDriver] Driver notified');
    } catch (notifError) {
      console.error('⚠️ [AssignDriver] Error notifying driver:', notifError);
    }

    // 9. Notificar al pasajero
    try {
      const Notification = mongoose.model('notification');
      await Notification.create({
        user: ride.user._id,
        type: 'ride_accepted',
        title: '✅ Driver Found!',
        message: `Your driver is ${bestDriver.eta_minutes} minutes away`,
        data: {
          ride_id: ride._id,
          driver_email: bestDriver.driver_email,
          eta_minutes: bestDriver.eta_minutes
        },
        read: false
      });
      console.log('✅ [AssignDriver] Passenger notified');
    } catch (notifError) {
      console.error('⚠️ [AssignDriver] Error notifying passenger:', notifError);
    }

    console.log('🎉 [AssignDriver] Assignment completed successfully');

    return res.json({
      success: true,
      assigned_driver: {
        id: provider._id,
        email: bestDriver.driver_email,
        name: bestDriver.driver_name,
        phone: bestDriver.driver_phone,
        rating: bestDriver.rating,
        total_trips: bestDriver.total_trips,
        vehicle: bestDriver.vehicle,
        eta_minutes: bestDriver.eta_minutes,
        distance_km: bestDriver.distance_km,
        match_score: bestDriver.match_score
      },
      ride_status: 'accepted',
      alternatives_count: scoredDrivers.length - 1,
      scoring_breakdown: {
        total_candidates: availableDrivers.length,
        suitable_candidates: suitableDrivers.length,
        scored_candidates: scoredDrivers.length,
        best_score: bestDriver.match_score
      }
    });

  } catch (error) {
    console.error('❌ Assign driver error:', error);
    return res.status(500).json({
      success: false,
      error: error.message || 'Failed to assign driver'
    });
  }
};
