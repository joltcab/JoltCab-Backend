/**
 * Dashboard Controller - Funcionalidades de Dashboard Usuario y Conductor
 */

const mongoose = require('mongoose');
const Trip = mongoose.model('trip');
const Provider = mongoose.model('provider');
const User = mongoose.model('user');
const TripOffer = require('./negotiation').TripOffer || mongoose.model('trip_offer');
const utils = require('./utils');

/**
 * Solicitar viaje por WhatsApp (sin app)
 */
exports.requestViaWhatsApp = async (req, res) => {
  try {
    const {
      user_name,
      user_phone,
      pickup_address,
      destination_address,
      vehicle_type,
      suggested_price
    } = req.body;

    if (!user_name || !user_phone || !pickup_address || !destination_address) {
      return res.json({
        success: false,
        error_code: 400,
        message: 'Missing required fields'
      });
    }

    // Generar mensaje para WhatsApp
    const message = `Hola JoltCab! 🚗

Necesito un viaje:

📍 Origen: ${pickup_address}
📍 Destino: ${destination_address}
🚗 Tipo: ${vehicle_type || 'Sedan'}
💰 Precio sugerido: $${suggested_price || 'A negociar'}

Nombre: ${user_name}
Teléfono: ${user_phone}

¿Pueden confirmar?`;

    // Número de WhatsApp de JoltCab (configurar en settings)
    const joltcabWhatsApp = process.env.JOLTCAB_WHATSAPP || '+1234567890';
    
    const whatsappLink = `https://wa.me/${joltcabWhatsApp.replace('+', '')}?text=${encodeURIComponent(message)}`;

    // Registrar solicitud en base de datos para seguimiento
    const tripRequest = new Trip({
      user_name: user_name,
      user_phone: user_phone,
      pickup_address: pickup_address,
      destination_address: destination_address,
      vehicle_type: vehicle_type || 'sedan',
      user_suggested_price: suggested_price,
      trip_status: 'requested_via_whatsapp',
      requested_via: 'whatsapp',
      created_at: new Date()
    });

    await tripRequest.save();

    res.json({
      success: true,
      whatsapp_link: whatsappLink,
      message: 'WhatsApp link generated',
      trip_request_id: tripRequest._id,
      pre_filled_message: message
    });

  } catch (error) {
    console.error('Request via WhatsApp error:', error);
    res.status(500).json({
      success: false,
      message: 'Error generating WhatsApp link'
    });
  }
};

/**
 * Ver viajes disponibles para conductor
 */
exports.getAvailableTrips = async (req, res) => {
  try {
    const { provider_id, latitude, longitude, radius } = req.body;

    if (!provider_id || !latitude || !longitude) {
      return res.json({
        success: false,
        error_code: 400,
        message: 'Missing required fields'
      });
    }

    // Buscar viajes cercanos disponibles
    const availableTrips = await Trip.find({
      trip_status: { $in: ['waiting_for_provider', 'waiting_for_offers'] },
      pickup_location: {
        $near: {
          $geometry: {
            type: 'Point',
            coordinates: [longitude, latitude]
          },
          $maxDistance: radius || 5000
        }
      }
    }).limit(20);

    // Formatear trips
    const formattedTrips = availableTrips.map(trip => {
      const tripData = {
        trip_id: trip._id,
        pickup_address: trip.pickup_address,
        destination_address: trip.destination_address,
        distance: trip.distance,
        duration: trip.duration,
        vehicle_type: trip.vehicle_type,
        created_at: trip.created_at
      };

      if (trip.is_negotiable) {
        tripData.type = 'negotiable';
        tripData.user_suggested_price = trip.user_suggested_price;
        tripData.estimated_price = trip.estimated_price;
        tripData.expires_at = trip.negotiation_expires_at;
        tripData.time_remaining = Math.max(0, Math.floor((new Date(trip.negotiation_expires_at) - new Date()) / 1000));
      } else {
        tripData.type = 'fixed_price';
        tripData.price = trip.total_amount || trip.estimated_price;
      }

      return tripData;
    });

    res.json({
      success: true,
      trips: formattedTrips,
      total: formattedTrips.length
    });

  } catch (error) {
    console.error('Get available trips error:', error);
    res.status(500).json({
      success: false,
      message: 'Error getting available trips'
    });
  }
};

/**
 * Ver ofertas del conductor
 */
exports.getMyOffers = async (req, res) => {
  try {
    const { provider_id, status } = req.body;

    if (!provider_id) {
      return res.json({
        success: false,
        error_code: 400,
        message: 'provider_id is required'
      });
    }

    const query = { provider_id };
    if (status) {
      query.status = status;
    }

    const offers = await TripOffer.find(query)
      .populate('trip_id')
      .sort({ created_at: -1 })
      .limit(50);

    const formattedOffers = offers.map(offer => ({
      offer_id: offer._id,
      trip_id: offer.trip_id._id,
      offered_price: offer.offered_price,
      message: offer.message,
      status: offer.status,
      created_at: offer.created_at,
      expires_at: offer.expires_at,
      accepted_at: offer.accepted_at,
      rejected_at: offer.rejected_at,
      trip_details: {
        pickup_address: offer.trip_id.pickup_address,
        destination_address: offer.trip_id.destination_address,
        distance: offer.trip_id.distance,
        user_suggested_price: offer.trip_id.user_suggested_price
      }
    }));

    res.json({
      success: true,
      offers: formattedOffers,
      total: formattedOffers.length
    });

  } catch (error) {
    console.error('Get my offers error:', error);
    res.status(500).json({
      success: false,
      message: 'Error getting offers'
    });
  }
};

/**
 * Estadísticas del conductor (hoy)
 */
exports.getDriverStats = async (req, res) => {
  try {
    const { provider_id } = req.body;

    if (!provider_id) {
      return res.json({
        success: false,
        error_code: 400,
        message: 'provider_id is required'
      });
    }

    const provider = await Provider.findById(provider_id);
    
    if (!provider) {
      return res.json({
        success: false,
        error_code: 404,
        message: 'Provider not found'
      });
    }

    // Obtener viajes de hoy
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const todayTrips = await Trip.find({
      confirmed_provider: provider_id,
      trip_status: 'completed',
      completed_at: { $gte: today }
    });

    // Calcular estadísticas
    const totalTrips = todayTrips.length;
    const totalEarnings = todayTrips.reduce((sum, trip) => sum + (trip.total_amount || 0), 0);
    const avgRating = todayTrips.length > 0 
      ? todayTrips.reduce((sum, trip) => sum + (trip.provider_rating || 0), 0) / todayTrips.length 
      : 0;

    // Tiempo online (simplificado - calcular desde última conexión)
    const onlineTime = provider.is_online 
      ? Math.floor((new Date() - provider.last_online_at) / 1000 / 60) 
      : 0;

    // Ofertas de hoy
    const todayOffers = await TripOffer.find({
      provider_id: provider_id,
      created_at: { $gte: today }
    });

    const acceptedOffers = todayOffers.filter(o => o.status === 'accepted').length;
    const rejectedOffers = todayOffers.filter(o => o.status === 'rejected').length;
    const pendingOffers = todayOffers.filter(o => o.status === 'pending').length;

    res.json({
      success: true,
      stats: {
        today: {
          trips: totalTrips,
          earnings: totalEarnings.toFixed(2),
          avg_rating: avgRating.toFixed(1),
          online_time_minutes: onlineTime
        },
        offers: {
          total: todayOffers.length,
          accepted: acceptedOffers,
          rejected: rejectedOffers,
          pending: pendingOffers,
          acceptance_rate: todayOffers.length > 0 
            ? ((acceptedOffers / todayOffers.length) * 100).toFixed(1) 
            : 0
        },
        overall: {
          total_trips: provider.total_trips || 0,
          rating: provider.rating || 0,
          total_earnings: provider.total_earnings || 0
        },
        status: {
          is_online: provider.is_online,
          is_approved: provider.is_approved,
          is_available: provider.is_available
        }
      }
    });

  } catch (error) {
    console.error('Get driver stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Error getting driver stats'
    });
  }
};

/**
 * Estadísticas del usuario
 */
exports.getUserStats = async (req, res) => {
  try {
    const { user_id } = req.body;

    if (!user_id) {
      return res.json({
        success: false,
        error_code: 400,
        message: 'user_id is required'
      });
    }

    const user = await User.findById(user_id);
    
    if (!user) {
      return res.json({
        success: false,
        error_code: 404,
        message: 'User not found'
      });
    }

    // Obtener viajes completados
    const completedTrips = await Trip.find({
      user_id: user_id,
      trip_status: 'completed'
    });

    // Viajes negociados
    const negotiatedTrips = completedTrips.filter(t => t.is_negotiable);
    
    // Calcular ahorro en negociaciones
    const totalSaved = negotiatedTrips.reduce((sum, trip) => {
      const estimated = trip.estimated_price || 0;
      const paid = trip.total_amount || 0;
      return sum + Math.max(0, estimated - paid);
    }, 0);

    // Rating promedio
    const avgRating = completedTrips.length > 0
      ? completedTrips.reduce((sum, trip) => sum + (trip.user_rating || 0), 0) / completedTrips.length
      : 0;

    res.json({
      success: true,
      stats: {
        trips: {
          total: completedTrips.length,
          negotiated: negotiatedTrips.length,
          fixed_price: completedTrips.length - negotiatedTrips.length
        },
        savings: {
          total_saved: totalSaved.toFixed(2),
          avg_saved_per_trip: negotiatedTrips.length > 0 
            ? (totalSaved / negotiatedTrips.length).toFixed(2) 
            : 0
        },
        rating: avgRating.toFixed(1),
        wallet: {
          balance: user.wallet || 0,
          currency: user.wallet_currency_code || 'USD'
        }
      }
    });

  } catch (error) {
    console.error('Get user stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Error getting user stats'
    });
  }
};

module.exports = exports;
