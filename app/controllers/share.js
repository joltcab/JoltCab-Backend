/**
 * Share Controller - Compartir Viaje y Navegación
 */

const mongoose = require('mongoose');
const Trip = mongoose.model('trip');
const User = mongoose.model('user');
const Provider = mongoose.model('provider');
const utils = require('./utils');

/**
 * Generar link para compartir viaje
 */
exports.generateShareLink = async (req, res) => {
  try {
    const { trip_id, user_id } = req.body;

    if (!trip_id || !user_id) {
      return res.json({
        success: false,
        error_code: 400,
        message: 'trip_id and user_id are required'
      });
    }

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

    // Generar token único para compartir
    const shareToken = utils.tokenGenerator(32);
    trip.share_token = shareToken;
    trip.share_expires_at = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 horas
    trip.share_enabled = true;
    await trip.save();

    const shareLink = `https://joltcab.com/share/trip/${trip_id}?token=${shareToken}`;

    res.json({
      success: true,
      share_link: shareLink,
      expires_in: '24 hours',
      qr_code: `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(shareLink)}`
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
 * Compartir viaje por SMS/WhatsApp
 */
exports.shareViaMessage = async (req, res) => {
  try {
    const { trip_id, user_id, contact_phone, method } = req.body;

    if (!trip_id || !user_id || !contact_phone) {
      return res.json({
        success: false,
        error_code: 400,
        message: 'Missing required fields'
      });
    }

    const trip = await Trip.findById(trip_id).populate('user_id').populate('confirmed_provider');
    
    if (!trip) {
      return res.json({
        success: false,
        error_code: 404,
        message: 'Trip not found'
      });
    }

    // Generar link si no existe
    if (!trip.share_token) {
      const shareToken = utils.tokenGenerator(32);
      trip.share_token = shareToken;
      trip.share_expires_at = new Date(Date.now() + 24 * 60 * 60 * 1000);
      trip.share_enabled = true;
      await trip.save();
    }

    const shareLink = `https://joltcab.com/share/trip/${trip_id}?token=${trip.share_token}`;
    
    const message = `${trip.user_id.first_name} está compartiendo su viaje contigo. Sigue su ubicación en tiempo real: ${shareLink}`;

    // Enviar según el método
    if (method === 'whatsapp') {
      // WhatsApp Web link
      const whatsappLink = `https://wa.me/${contact_phone}?text=${encodeURIComponent(message)}`;
      
      res.json({
        success: true,
        method: 'whatsapp',
        whatsapp_link: whatsappLink,
        message: 'Open WhatsApp to send'
      });
    } else {
      // SMS
      try {
        await utils.sendSMS(contact_phone, message);
        
        res.json({
          success: true,
          method: 'sms',
          message: 'SMS sent successfully'
        });
      } catch (error) {
        res.json({
          success: false,
          message: 'Error sending SMS'
        });
      }
    }

  } catch (error) {
    console.error('Share via message error:', error);
    res.status(500).json({
      success: false,
      message: 'Error sharing trip'
    });
  }
};

/**
 * Vista pública de viaje compartido
 */
exports.viewSharedTrip = async (req, res) => {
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
    if (!trip.share_enabled || trip.share_token !== token) {
      return res.status(403).render('error', {
        message: 'Invalid or expired link'
      });
    }

    // Verificar expiración
    if (new Date() > trip.share_expires_at) {
      return res.status(403).render('error', {
        message: 'Link expired'
      });
    }

    // Renderizar página de tracking
    res.render('shared_trip', {
      trip: trip,
      user_name: `${trip.user_id.first_name} ${trip.user_id.last_name}`,
      provider_name: trip.confirmed_provider ? 
        `${trip.confirmed_provider.first_name} ${trip.confirmed_provider.last_name}` : 
        'Esperando conductor',
      provider_vehicle: trip.confirmed_provider ? 
        `${trip.confirmed_provider.vehicle_model} - ${trip.confirmed_provider.vehicle_plate}` : 
        null,
      current_location: trip.provider_location || trip.pickup_location,
      trip_status: trip.trip_status,
      trip_id: trip_id,
      share_token: token
    });

  } catch (error) {
    console.error('View shared trip error:', error);
    res.status(500).render('error', {
      message: 'Error loading trip'
    });
  }
};

/**
 * Desactivar compartir viaje
 */
exports.disableSharing = async (req, res) => {
  try {
    const { trip_id, user_id } = req.body;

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

    trip.share_enabled = false;
    await trip.save();

    res.json({
      success: true,
      message: 'Sharing disabled'
    });

  } catch (error) {
    console.error('Disable sharing error:', error);
    res.status(500).json({
      success: false,
      message: 'Error disabling sharing'
    });
  }
};

/**
 * Abrir navegación en Waze
 */
exports.openWaze = async (req, res) => {
  try {
    const { latitude, longitude, address } = req.body;

    if (!latitude || !longitude) {
      return res.json({
        success: false,
        error_code: 400,
        message: 'latitude and longitude are required'
      });
    }

    // Generar links para Waze
    const wazeUrl = `waze://?ll=${latitude},${longitude}&navigate=yes`;
    const wazeWebUrl = `https://waze.com/ul?ll=${latitude},${longitude}&navigate=yes`;
    
    // Google Maps como fallback
    const googleMapsUrl = `https://www.google.com/maps/dir/?api=1&destination=${latitude},${longitude}`;

    res.json({
      success: true,
      navigation: {
        waze: {
          app: wazeUrl,
          web: wazeWebUrl
        },
        google_maps: googleMapsUrl
      },
      instructions: {
        ios: 'Use waze:// URL to open Waze app',
        android: 'Use waze:// URL to open Waze app',
        web: 'Use web URL if app is not installed'
      }
    });

  } catch (error) {
    console.error('Open Waze error:', error);
    res.status(500).json({
      success: false,
      message: 'Error generating navigation links'
    });
  }
};

/**
 * Obtener opciones de navegación para un viaje
 */
exports.getNavigationOptions = async (req, res) => {
  try {
    const { trip_id } = req.body;

    if (!trip_id) {
      return res.json({
        success: false,
        error_code: 400,
        message: 'trip_id is required'
      });
    }

    const trip = await Trip.findById(trip_id);
    
    if (!trip) {
      return res.json({
        success: false,
        error_code: 404,
        message: 'Trip not found'
      });
    }

    const destination = {
      latitude: trip.destination_latitude,
      longitude: trip.destination_longitude,
      address: trip.destination_address
    };

    // Generar links para todas las opciones
    const navigationOptions = {
      waze: {
        app: `waze://?ll=${destination.latitude},${destination.longitude}&navigate=yes`,
        web: `https://waze.com/ul?ll=${destination.latitude},${destination.longitude}&navigate=yes`
      },
      google_maps: {
        app: `comgooglemaps://?daddr=${destination.latitude},${destination.longitude}&directionsmode=driving`,
        web: `https://www.google.com/maps/dir/?api=1&destination=${destination.latitude},${destination.longitude}`
      },
      apple_maps: {
        app: `maps://?daddr=${destination.latitude},${destination.longitude}`
      }
    };

    res.json({
      success: true,
      destination: destination,
      navigation_options: navigationOptions
    });

  } catch (error) {
    console.error('Get navigation options error:', error);
    res.status(500).json({
      success: false,
      message: 'Error getting navigation options'
    });
  }
};

module.exports = exports;
