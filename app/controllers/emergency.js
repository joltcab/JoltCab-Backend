/**
 * Emergency Controller - Sistema de Pánico y Emergencias
 */

const mongoose = require('mongoose');
const User = mongoose.model('user');
const Provider = mongoose.model('provider');
const Trip = mongoose.model('trip');
const EmergencyContact = mongoose.model('emergency_contact_detail');
const utils = require('./utils');
const allemails = require('./emails');

/**
 * Activar botón de pánico
 */
exports.activatePanic = async (req, res) => {
  try {
    const { user_id, trip_id, location, user_type } = req.body;

    if (!user_id || !trip_id) {
      return res.json({
        success: false,
        error_code: 400,
        message: 'user_id and trip_id are required'
      });
    }

    // Obtener información del viaje
    const trip = await Trip.findById(trip_id)
      .populate('user_id')
      .populate('confirmed_provider');

    if (!trip) {
      return res.json({
        success: false,
        error_code: 404,
        message: 'Trip not found'
      });
    }

    // Marcar viaje como emergencia
    trip.is_emergency = true;
    trip.emergency_activated_at = new Date();
    trip.emergency_location = location;
    await trip.save();

    // Obtener contactos de emergencia
    const emergencyContacts = await EmergencyContact.find({
      user_id: user_id,
      is_active: true
    });

    // Notificar contactos de emergencia
    const notificationPromises = emergencyContacts.map(async (contact) => {
      // SMS
      const message = `🚨 EMERGENCIA: ${trip.user_id.first_name} ${trip.user_id.last_name} activó el botón de pánico durante un viaje. Ubicación: https://maps.google.com/?q=${location.latitude},${location.longitude}`;
      
      try {
        await utils.sendSMS(contact.country_phone_code + contact.phone, message);
      } catch (error) {
        console.error('Error sending emergency SMS:', error);
      }

      // Push notification si tiene la app
      if (contact.device_token) {
        utils.sendPushNotification(
          constant_json.USER_UNIQUE_NUMBER,
          contact.device_type,
          contact.device_token,
          'EMERGENCY_ALERT',
          constant_json.PUSH_NOTIFICATION_SOUND_FILE_IN_IOS,
          {
            trip_id: trip_id,
            location: location,
            user_name: `${trip.user_id.first_name} ${trip.user_id.last_name}`
          }
        );
      }
    });

    await Promise.all(notificationPromises);

    // Notificar al admin
    const adminNotification = {
      type: 'EMERGENCY',
      trip_id: trip_id,
      user_id: user_id,
      provider_id: trip.confirmed_provider?._id,
      location: location,
      timestamp: new Date(),
      user_name: `${trip.user_id.first_name} ${trip.user_id.last_name}`,
      provider_name: trip.confirmed_provider ? 
        `${trip.confirmed_provider.first_name} ${trip.confirmed_provider.last_name}` : 
        'No asignado'
    };

    // Emitir evento Socket.IO para admin dashboard
    if (global.io) {
      global.io.emit('emergency_alert', adminNotification);
    }

    // Log de emergencia
    console.error('🚨 EMERGENCY ACTIVATED:', {
      trip_id: trip_id,
      user_id: user_id,
      location: location,
      time: new Date().toISOString()
    });

    // Email al admin
    try {
      allemails.sendEmergencyAlertEmail(trip, location);
    } catch (error) {
      console.error('Error sending emergency email:', error);
    }

    res.json({
      success: true,
      message: 'Emergency activated. Contacts notified.',
      emergency_id: trip._id,
      contacts_notified: emergencyContacts.length,
      share_link: `https://joltcab.com/emergency/${trip._id}`
    });

  } catch (error) {
    console.error('Panic button error:', error);
    res.status(500).json({
      success: false,
      message: 'Error activating emergency',
      error: error.message
    });
  }
};

/**
 * Desactivar emergencia
 */
exports.deactivatePanic = async (req, res) => {
  try {
    const { trip_id, user_id, safe_word } = req.body;

    const trip = await Trip.findById(trip_id);

    if (!trip) {
      return res.json({
        success: false,
        error_code: 404,
        message: 'Trip not found'
      });
    }

    // Verificar que es el usuario correcto
    if (trip.user_id.toString() !== user_id) {
      return res.json({
        success: false,
        error_code: 403,
        message: 'Unauthorized'
      });
    }

    trip.is_emergency = false;
    trip.emergency_deactivated_at = new Date();
    trip.emergency_safe_word = safe_word;
    await trip.save();

    // Notificar que la emergencia fue desactivada
    if (global.io) {
      global.io.emit('emergency_deactivated', {
        trip_id: trip_id,
        timestamp: new Date()
      });
    }

    res.json({
      success: true,
      message: 'Emergency deactivated'
    });

  } catch (error) {
    console.error('Deactivate panic error:', error);
    res.status(500).json({
      success: false,
      message: 'Error deactivating emergency'
    });
  }
};

/**
 * Obtener estado de emergencia
 */
exports.getEmergencyStatus = async (req, res) => {
  try {
    const { trip_id } = req.body;

    const trip = await Trip.findById(trip_id)
      .populate('user_id')
      .populate('confirmed_provider');

    if (!trip) {
      return res.json({
        success: false,
        error_code: 404,
        message: 'Trip not found'
      });
    }

    res.json({
      success: true,
      is_emergency: trip.is_emergency || false,
      emergency_activated_at: trip.emergency_activated_at,
      emergency_location: trip.emergency_location,
      trip_details: {
        user: {
          name: `${trip.user_id.first_name} ${trip.user_id.last_name}`,
          phone: trip.user_id.phone
        },
        provider: trip.confirmed_provider ? {
          name: `${trip.confirmed_provider.first_name} ${trip.confirmed_provider.last_name}`,
          phone: trip.confirmed_provider.phone,
          vehicle: trip.confirmed_provider.vehicle_model
        } : null,
        pickup: trip.pickup_address,
        destination: trip.destination_address
      }
    });

  } catch (error) {
    console.error('Get emergency status error:', error);
    res.status(500).json({
      success: false,
      message: 'Error getting emergency status'
    });
  }
};

/**
 * Compartir ubicación de emergencia (link público)
 */
exports.getEmergencyShareLink = async (req, res) => {
  try {
    const { trip_id } = req.params;

    const trip = await Trip.findById(trip_id)
      .populate('user_id')
      .populate('confirmed_provider');

    if (!trip) {
      return res.status(404).json({
        success: false,
        message: 'Trip not found'
      });
    }

    // Generar token temporal para acceso público
    const shareToken = utils.tokenGenerator(32);
    trip.emergency_share_token = shareToken;
    trip.emergency_share_expires = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 horas
    await trip.save();

    const shareLink = `https://joltcab.com/emergency/track/${trip_id}?token=${shareToken}`;

    res.json({
      success: true,
      share_link: shareLink,
      expires_in: '24 hours'
    });

  } catch (error) {
    console.error('Generate share link error:', error);
    res.status(500).json({
      success: false,
      message: 'Error generating share link'
    });
  }
};

/**
 * Vista pública de emergencia (para contactos)
 */
exports.trackEmergency = async (req, res) => {
  try {
    const { trip_id } = req.params;
    const { token } = req.query;

    const trip = await Trip.findById(trip_id)
      .populate('user_id')
      .populate('confirmed_provider');

    if (!trip) {
      return res.status(404).render('error', {
        message: 'Trip not found'
      });
    }

    // Verificar token
    if (trip.emergency_share_token !== token) {
      return res.status(403).render('error', {
        message: 'Invalid or expired link'
      });
    }

    // Verificar expiración
    if (new Date() > trip.emergency_share_expires) {
      return res.status(403).render('error', {
        message: 'Link expired'
      });
    }

    // Renderizar página de tracking
    res.render('emergency_track', {
      trip: trip,
      is_emergency: trip.is_emergency,
      current_location: trip.provider_location || trip.emergency_location,
      user_name: `${trip.user_id.first_name} ${trip.user_id.last_name}`,
      provider_name: trip.confirmed_provider ? 
        `${trip.confirmed_provider.first_name} ${trip.confirmed_provider.last_name}` : 
        'No asignado',
      trip_id: trip_id
    });

  } catch (error) {
    console.error('Track emergency error:', error);
    res.status(500).render('error', {
      message: 'Error loading emergency tracking'
    });
  }
};

module.exports = exports;
