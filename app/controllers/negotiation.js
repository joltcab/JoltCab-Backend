/**
 * Negotiation Controller - Sistema de Ofertas (InDrive Style)
 */

const mongoose = require('mongoose');
const Trip = mongoose.model('trip');
const Provider = mongoose.model('provider');
const User = mongoose.model('user');
const utils = require('./utils');

// Modelo de oferta
const TripOffer = mongoose.model('trip_offer') || mongoose.model('trip_offer', new mongoose.Schema({
  trip_id: { type: mongoose.Schema.Types.ObjectId, ref: 'trip', required: true },
  provider_id: { type: mongoose.Schema.Types.ObjectId, ref: 'provider', required: true },
  offered_price: { type: Number, required: true },
  message: { type: String },
  status: { type: String, enum: ['pending', 'accepted', 'rejected', 'expired'], default: 'pending' },
  created_at: { type: Date, default: Date.now },
  expires_at: { type: Date },
  accepted_at: { type: Date },
  rejected_at: { type: Date }
}));

/**
 * Crear viaje con precio negociable
 */
exports.createNegotiableTrip = async (req, res) => {
  try {
    const {
      user_id,
      pickup_latitude,
      pickup_longitude,
      pickup_address,
      destination_latitude,
      destination_longitude,
      destination_address,
      city_id,
      vehicle_type,
      user_suggested_price,  // Precio sugerido por el usuario
      negotiation_timeout    // Tiempo para recibir ofertas (minutos)
    } = req.body;

    // Crear viaje con modo negociación
    const trip = new Trip({
      user_id,
      pickup_latitude,
      pickup_longitude,
      pickup_address,
      destination_latitude,
      destination_longitude,
      destination_address,
      city_id,
      vehicle_type,
      is_negotiable: true,
      user_suggested_price: user_suggested_price || null,
      negotiation_timeout: negotiation_timeout || 5, // 5 minutos por defecto
      negotiation_expires_at: new Date(Date.now() + (negotiation_timeout || 5) * 60 * 1000),
      trip_status: 'waiting_for_offers',
      created_at: new Date()
    });

    await trip.save();

    // Buscar conductores cercanos
    const nearbyProviders = await Provider.find({
      location: {
        $near: {
          $geometry: {
            type: 'Point',
            coordinates: [pickup_longitude, pickup_latitude]
          },
          $maxDistance: 5000 // 5km
        }
      },
      is_online: true,
      is_approved: true
    }).limit(20);

    // Notificar a conductores cercanos
    nearbyProviders.forEach(provider => {
      if (provider.device_token) {
        utils.sendPushNotification(
          constant_json.PROVIDER_UNIQUE_NUMBER,
          provider.device_type,
          provider.device_token,
          'NEW_NEGOTIABLE_TRIP',
          constant_json.PUSH_NOTIFICATION_SOUND_FILE_IN_IOS,
          {
            trip_id: trip._id,
            pickup_address,
            destination_address,
            user_suggested_price,
            expires_in: negotiation_timeout
          }
        );
      }
    });

    // Emitir evento Socket.IO
    if (global.io) {
      global.io.emit('new_negotiable_trip', {
        trip_id: trip._id,
        pickup_location: { latitude: pickup_latitude, longitude: pickup_longitude },
        destination_location: { latitude: destination_latitude, longitude: destination_longitude },
        user_suggested_price,
        expires_at: trip.negotiation_expires_at
      });
    }

    res.json({
      success: true,
      trip_id: trip._id,
      message: 'Negotiable trip created. Waiting for offers...',
      expires_at: trip.negotiation_expires_at,
      nearby_drivers: nearbyProviders.length
    });

  } catch (error) {
    console.error('Create negotiable trip error:', error);
    res.status(500).json({
      success: false,
      message: 'Error creating negotiable trip'
    });
  }
};

/**
 * Conductor hace una oferta
 */
exports.makeOffer = async (req, res) => {
  try {
    const { trip_id, provider_id, offered_price, message } = req.body;

    if (!trip_id || !provider_id || !offered_price) {
      return res.json({
        success: false,
        error_code: 400,
        message: 'Missing required fields'
      });
    }

    // Verificar que el viaje existe y es negociable
    const trip = await Trip.findById(trip_id).populate('user_id');
    
    if (!trip) {
      return res.json({
        success: false,
        error_code: 404,
        message: 'Trip not found'
      });
    }

    if (!trip.is_negotiable) {
      return res.json({
        success: false,
        error_code: 400,
        message: 'Trip is not negotiable'
      });
    }

    // Verificar que no ha expirado
    if (new Date() > trip.negotiation_expires_at) {
      return res.json({
        success: false,
        error_code: 400,
        message: 'Negotiation period expired'
      });
    }

    // Verificar que el conductor no ha hecho una oferta ya
    const existingOffer = await TripOffer.findOne({
      trip_id,
      provider_id,
      status: 'pending'
    });

    if (existingOffer) {
      return res.json({
        success: false,
        error_code: 400,
        message: 'You already made an offer for this trip'
      });
    }

    // Crear oferta
    const offer = new TripOffer({
      trip_id,
      provider_id,
      offered_price,
      message: message || '',
      status: 'pending',
      created_at: new Date(),
      expires_at: trip.negotiation_expires_at
    });

    await offer.save();

    // Obtener información del conductor
    const provider = await Provider.findById(provider_id);

    // Notificar al usuario
    if (trip.user_id.device_token) {
      utils.sendPushNotification(
        constant_json.USER_UNIQUE_NUMBER,
        trip.user_id.device_type,
        trip.user_id.device_token,
        'NEW_TRIP_OFFER',
        constant_json.PUSH_NOTIFICATION_SOUND_FILE_IN_IOS,
        {
          trip_id,
          provider_name: `${provider.first_name} ${provider.last_name}`,
          offered_price,
          provider_rating: provider.rating
        }
      );
    }

    // Emitir evento Socket.IO
    if (global.io) {
      global.io.emit(`trip_offer:${trip_id}`, {
        offer_id: offer._id,
        provider_id,
        provider_name: `${provider.first_name} ${provider.last_name}`,
        provider_rating: provider.rating,
        provider_picture: provider.picture,
        vehicle_model: provider.vehicle_model,
        vehicle_plate: provider.vehicle_plate,
        offered_price,
        message,
        created_at: offer.created_at
      });
    }

    res.json({
      success: true,
      offer_id: offer._id,
      message: 'Offer sent to user'
    });

  } catch (error) {
    console.error('Make offer error:', error);
    res.status(500).json({
      success: false,
      message: 'Error making offer'
    });
  }
};

/**
 * Usuario acepta una oferta
 */
exports.acceptOffer = async (req, res) => {
  try {
    const { offer_id, user_id } = req.body;

    if (!offer_id || !user_id) {
      return res.json({
        success: false,
        error_code: 400,
        message: 'Missing required fields'
      });
    }

    const offer = await TripOffer.findById(offer_id);
    
    if (!offer) {
      return res.json({
        success: false,
        error_code: 404,
        message: 'Offer not found'
      });
    }

    if (offer.status !== 'pending') {
      return res.json({
        success: false,
        error_code: 400,
        message: 'Offer is no longer available'
      });
    }

    // Actualizar oferta
    offer.status = 'accepted';
    offer.accepted_at = new Date();
    await offer.save();

    // Actualizar viaje
    const trip = await Trip.findById(offer.trip_id);
    trip.confirmed_provider = offer.provider_id;
    trip.total_amount = offer.offered_price;
    trip.trip_status = 'accepted';
    trip.is_negotiable = false;
    await trip.save();

    // Rechazar todas las demás ofertas
    await TripOffer.updateMany(
      {
        trip_id: offer.trip_id,
        _id: { $ne: offer_id },
        status: 'pending'
      },
      {
        $set: {
          status: 'rejected',
          rejected_at: new Date()
        }
      }
    );

    // Notificar al conductor aceptado
    const provider = await Provider.findById(offer.provider_id);
    if (provider.device_token) {
      utils.sendPushNotification(
        constant_json.PROVIDER_UNIQUE_NUMBER,
        provider.device_type,
        provider.device_token,
        'OFFER_ACCEPTED',
        constant_json.PUSH_NOTIFICATION_SOUND_FILE_IN_IOS,
        {
          trip_id: trip._id,
          accepted_price: offer.offered_price
        }
      );
    }

    // Emitir eventos Socket.IO
    if (global.io) {
      global.io.emit(`offer_accepted:${offer.trip_id}`, {
        offer_id,
        provider_id: offer.provider_id,
        accepted_price: offer.offered_price
      });
    }

    res.json({
      success: true,
      trip_id: trip._id,
      provider_id: offer.provider_id,
      final_price: offer.offered_price,
      message: 'Offer accepted. Driver assigned.'
    });

  } catch (error) {
    console.error('Accept offer error:', error);
    res.status(500).json({
      success: false,
      message: 'Error accepting offer'
    });
  }
};

/**
 * Obtener ofertas de un viaje
 */
exports.getTripOffers = async (req, res) => {
  try {
    const { trip_id } = req.body;

    if (!trip_id) {
      return res.json({
        success: false,
        error_code: 400,
        message: 'trip_id is required'
      });
    }

    const offers = await TripOffer.find({ trip_id })
      .populate('provider_id')
      .sort({ offered_price: 1 }); // Ordenar por precio (menor a mayor)

    const offersWithDetails = offers.map(offer => ({
      offer_id: offer._id,
      provider_id: offer.provider_id._id,
      provider_name: `${offer.provider_id.first_name} ${offer.provider_id.last_name}`,
      provider_rating: offer.provider_id.rating,
      provider_picture: offer.provider_id.picture,
      vehicle_model: offer.provider_id.vehicle_model,
      vehicle_plate: offer.provider_id.vehicle_plate,
      offered_price: offer.offered_price,
      message: offer.message,
      status: offer.status,
      created_at: offer.created_at
    }));

    res.json({
      success: true,
      offers: offersWithDetails,
      total: offers.length
    });

  } catch (error) {
    console.error('Get trip offers error:', error);
    res.status(500).json({
      success: false,
      message: 'Error getting trip offers'
    });
  }
};

module.exports = exports;
