/**
 * Rate Ride Controller
 * Portado de Base44: rateRide.js
 * 
 * Sistema completo de calificaciones
 * - Pasajero califica conductor
 * - Conductor califica pasajero
 * - Actualiza ratings promedio
 */

const mongoose = require('mongoose');

/**
 * Calificar viaje
 * POST /api/trips/rate-ride
 */
exports.rateRide = async (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: 'Unauthorized'
      });
    }

    const {
      ride_id,
      rating, // 1-5 stars
      comment = null,
      tags = []
    } = req.body;

    if (!ride_id || !rating) {
      return res.status(400).json({
        success: false,
        error: 'Missing required fields'
      });
    }

    if (rating < 1 || rating > 5) {
      return res.status(400).json({
        success: false,
        error: 'Rating must be between 1 and 5'
      });
    }

    console.log('⭐ [RateRide] Rating ride:', ride_id, 'Rating:', rating);

    // 1. Obtener viaje
    const Request = mongoose.model('request');
    const ride = await Request.findById(ride_id)
      .populate('user')
      .populate('provider');

    if (!ride) {
      return res.status(404).json({
        success: false,
        error: 'Ride not found'
      });
    }

    // 2. Verificar que el viaje está completado
    if (!ride.is_trip_completed) {
      return res.status(400).json({
        success: false,
        error: 'Can only rate completed rides'
      });
    }

    // 3. Determinar quién está calificando
    const isPassenger = ride.user._id.toString() === req.user.id;
    const isDriver = ride.provider && ride.provider.user.toString() === req.user.id;

    if (!isPassenger && !isDriver) {
      return res.status(403).json({
        success: false,
        error: 'Not part of this ride'
      });
    }

    // 4. Verificar que no se haya calificado ya
    if (isPassenger && ride.user_rated) {
      return res.status(400).json({
        success: false,
        error: 'You already rated this ride'
      });
    }

    if (isDriver && ride.provider_rated) {
      return res.status(400).json({
        success: false,
        error: 'You already rated this ride'
      });
    }

    // 5. Actualizar rating en el viaje
    if (isPassenger) {
      ride.user_rated = true;
      ride.user_rating = rating;
      ride.user_comment = comment;
    } else {
      ride.provider_rated = true;
      ride.provider_rating = rating;
      ride.provider_comment = comment;
    }
    await ride.save();

    console.log('✅ [RateRide] Ride rated');

    // 6. Recalcular rating promedio
    if (isPassenger && ride.provider) {
      // Actualizar rating del conductor
      const Provider = mongoose.model('provider');
      const allRides = await Request.find({
        provider: ride.provider._id,
        is_trip_completed: 1,
        user_rated: true
      });

      const avgRating = allRides.reduce((sum, r) => sum + (r.user_rating || 0), 0) / allRides.length;
      const roundedAvg = Math.round(avgRating * 10) / 10;

      await Provider.findByIdAndUpdate(ride.provider._id, {
        rating: roundedAvg,
        total_ratings: allRides.length
      });

      console.log('✅ [RateRide] Driver rating updated:', roundedAvg);
    } else if (isDriver) {
      // Actualizar rating del pasajero
      const User = mongoose.model('user');
      const allRides = await Request.find({
        user: ride.user._id,
        is_trip_completed: 1,
        provider_rated: true
      });

      const avgRating = allRides.reduce((sum, r) => sum + (r.provider_rating || 0), 0) / allRides.length;
      const roundedAvg = Math.round(avgRating * 10) / 10;

      await User.findByIdAndUpdate(ride.user._id, {
        rating: roundedAvg
      });

      console.log('✅ [RateRide] Passenger rating updated:', roundedAvg);
    }

    // 7. Notificar
    try {
      const Notification = mongoose.model('notification');
      
      if (isPassenger && ride.provider) {
        await Notification.create({
          user: ride.provider.user,
          type: 'rating_received',
          title: '⭐ New Rating',
          message: `You received a ${rating}-star rating from a passenger`,
          data: { ride_id: ride._id, rating },
          read: false
        });
      } else if (isDriver) {
        await Notification.create({
          user: ride.user._id,
          type: 'rating_received',
          title: '⭐ New Rating',
          message: `You received a ${rating}-star rating from your driver`,
          data: { ride_id: ride._id, rating },
          read: false
        });
      }

      console.log('✅ [RateRide] Notification sent');
    } catch (notifError) {
      console.error('⚠️ Error sending notification:', notifError);
    }

    return res.json({
      success: true,
      rating: {
        ride_id: ride._id,
        rating,
        comment,
        rated_by: isPassenger ? 'passenger' : 'driver'
      }
    });

  } catch (error) {
    console.error('❌ Rate ride error:', error);
    return res.status(500).json({
      success: false,
      error: error.message || 'Failed to rate ride'
    });
  }
};
