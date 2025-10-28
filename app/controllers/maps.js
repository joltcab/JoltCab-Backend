/**
 * Maps Controller - Proxy para Google Maps API
 * La app móvil usa estos endpoints en lugar de llamar directamente a Google Maps
 */

const axios = require('axios');
const mongoose = require('mongoose');

// Función para obtener la API key desde la configuración del admin
async function getGoogleMapsApiKey() {
  try {
    // Cargar el modelo solo cuando se necesita (después de que mongoose lo registre)
    const AdminSettings = mongoose.model('admin_settings');
    const settings = await AdminSettings.findOne({});
    // Prioridad: 1. Admin settings, 2. Variable de entorno
    return settings?.web_app_google_key || process.env.GOOGLE_MAPS_API_KEY;
  } catch (error) {
    console.error('Error getting Google Maps API key:', error);
    return process.env.GOOGLE_MAPS_API_KEY;
  }
}

/**
 * Autocompletado de direcciones (Places Autocomplete)
 */
exports.autocomplete = async (req, res) => {
  try {
    const { input, location, radius, language } = req.body;

    if (!input) {
      return res.json({
        success: false,
        error_code: 400,
        message: 'input is required'
      });
    }

    // Obtener API key desde admin settings
    const GOOGLE_MAPS_API_KEY = await getGoogleMapsApiKey();
    
    if (!GOOGLE_MAPS_API_KEY) {
      return res.json({
        success: false,
        error_code: 500,
        message: 'Google Maps API key not configured. Please configure it in Admin Panel > Installation Settings'
      });
    }

    // Construir URL de Google Places Autocomplete
    let url = `https://maps.googleapis.com/maps/api/place/autocomplete/json?input=${encodeURIComponent(input)}&key=${GOOGLE_MAPS_API_KEY}`;
    
    if (location) {
      url += `&location=${location.latitude},${location.longitude}`;
    }
    
    if (radius) {
      url += `&radius=${radius}`;
    }
    
    if (language) {
      url += `&language=${language}`;
    }

    // Llamar a Google Maps API
    const response = await axios.get(url);

    res.json({
      success: true,
      predictions: response.data.predictions || [],
      status: response.data.status
    });

  } catch (error) {
    console.error('Autocomplete error:', error);
    res.status(500).json({
      success: false,
      message: 'Error getting autocomplete suggestions',
      error: error.message
    });
  }
};

/**
 * Obtener detalles de un lugar (Place Details)
 */
exports.placeDetails = async (req, res) => {
  try {
    const { place_id } = req.body;

    if (!place_id) {
      return res.json({
        success: false,
        error_code: 400,
        message: 'place_id is required'
      });
    }

    const GOOGLE_MAPS_API_KEY = await getGoogleMapsApiKey();
    if (!GOOGLE_MAPS_API_KEY) {
      return res.json({ success: false, error_code: 500, message: 'Google Maps API key not configured' });
    }

    // Llamar a Google Places Details API
    const url = `https://maps.googleapis.com/maps/api/place/details/json?place_id=${place_id}&key=${GOOGLE_MAPS_API_KEY}`;
    
    const response = await axios.get(url);

    if (response.data.status === 'OK') {
      const place = response.data.result;
      
      res.json({
        success: true,
        place: {
          place_id: place.place_id,
          name: place.name,
          formatted_address: place.formatted_address,
          location: {
            latitude: place.geometry.location.lat,
            longitude: place.geometry.location.lng
          },
          address_components: place.address_components,
          types: place.types
        }
      });
    } else {
      res.json({
        success: false,
        message: 'Place not found',
        status: response.data.status
      });
    }

  } catch (error) {
    console.error('Place details error:', error);
    res.status(500).json({
      success: false,
      message: 'Error getting place details',
      error: error.message
    });
  }
};

/**
 * Geocoding - Convertir dirección a coordenadas
 */
exports.geocode = async (req, res) => {
  try {
    const { address } = req.body;

    if (!address) {
      return res.json({
        success: false,
        error_code: 400,
        message: 'address is required'
      });
    }

    const GOOGLE_MAPS_API_KEY = await getGoogleMapsApiKey();
    if (!GOOGLE_MAPS_API_KEY) {
      return res.json({ success: false, error_code: 500, message: 'Google Maps API key not configured' });
    }

    // Llamar a Google Geocoding API
    const url = `https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(address)}&key=${GOOGLE_MAPS_API_KEY}`;
    
    const response = await axios.get(url);

    if (response.data.status === 'OK' && response.data.results.length > 0) {
      const result = response.data.results[0];
      
      res.json({
        success: true,
        location: {
          latitude: result.geometry.location.lat,
          longitude: result.geometry.location.lng
        },
        formatted_address: result.formatted_address,
        place_id: result.place_id,
        address_components: result.address_components
      });
    } else {
      res.json({
        success: false,
        message: 'Address not found',
        status: response.data.status
      });
    }

  } catch (error) {
    console.error('Geocoding error:', error);
    res.status(500).json({
      success: false,
      message: 'Error geocoding address',
      error: error.message
    });
  }
};

/**
 * Reverse Geocoding - Convertir coordenadas a dirección
 */
exports.reverseGeocode = async (req, res) => {
  try {
    const { latitude, longitude } = req.body;

    if (!latitude || !longitude) {
      return res.json({
        success: false,
        error_code: 400,
        message: 'latitude and longitude are required'
      });
    }

    const GOOGLE_MAPS_API_KEY = await getGoogleMapsApiKey();
    if (!GOOGLE_MAPS_API_KEY) {
      return res.json({ success: false, error_code: 500, message: 'Google Maps API key not configured' });
    }

    // Llamar a Google Reverse Geocoding API
    const url = `https://maps.googleapis.com/maps/api/geocode/json?latlng=${latitude},${longitude}&key=${GOOGLE_MAPS_API_KEY}`;
    
    const response = await axios.get(url);

    if (response.data.status === 'OK' && response.data.results.length > 0) {
      const result = response.data.results[0];
      
      res.json({
        success: true,
        address: result.formatted_address,
        place_id: result.place_id,
        address_components: result.address_components,
        location: {
          latitude: result.geometry.location.lat,
          longitude: result.geometry.location.lng
        }
      });
    } else {
      res.json({
        success: false,
        message: 'Location not found',
        status: response.data.status
      });
    }

  } catch (error) {
    console.error('Reverse geocoding error:', error);
    res.status(500).json({
      success: false,
      message: 'Error reverse geocoding',
      error: error.message
    });
  }
};

/**
 * Calcular ruta entre dos puntos (Directions)
 */
exports.directions = async (req, res) => {
  try {
    const { origin, destination, mode } = req.body;

    if (!origin || !destination) {
      return res.json({
        success: false,
        error_code: 400,
        message: 'origin and destination are required'
      });
    }

    const GOOGLE_MAPS_API_KEY = await getGoogleMapsApiKey();
    if (!GOOGLE_MAPS_API_KEY) {
      return res.json({ success: false, error_code: 500, message: 'Google Maps API key not configured' });
    }

    // Formato: "lat,lng" o dirección
    const originStr = typeof origin === 'object' 
      ? `${origin.latitude},${origin.longitude}` 
      : origin;
    
    const destinationStr = typeof destination === 'object' 
      ? `${destination.latitude},${destination.longitude}` 
      : destination;

    // Llamar a Google Directions API
    const url = `https://maps.googleapis.com/maps/api/directions/json?origin=${encodeURIComponent(originStr)}&destination=${encodeURIComponent(destinationStr)}&mode=${mode || 'driving'}&key=${GOOGLE_MAPS_API_KEY}`;
    
    const response = await axios.get(url);

    if (response.data.status === 'OK' && response.data.routes.length > 0) {
      const route = response.data.routes[0];
      const leg = route.legs[0];
      
      res.json({
        success: true,
        route: {
          distance: {
            text: leg.distance.text,
            value: leg.distance.value // metros
          },
          duration: {
            text: leg.duration.text,
            value: leg.duration.value // segundos
          },
          start_address: leg.start_address,
          end_address: leg.end_address,
          start_location: leg.start_location,
          end_location: leg.end_location,
          polyline: route.overview_polyline.points,
          steps: leg.steps.map(step => ({
            distance: step.distance,
            duration: step.duration,
            instruction: step.html_instructions.replace(/<[^>]*>/g, ''), // Remover HTML
            polyline: step.polyline.points
          }))
        }
      });
    } else {
      res.json({
        success: false,
        message: 'Route not found',
        status: response.data.status
      });
    }

  } catch (error) {
    console.error('Directions error:', error);
    res.status(500).json({
      success: false,
      message: 'Error getting directions',
      error: error.message
    });
  }
};

/**
 * Calcular distancia y tiempo entre múltiples puntos (Distance Matrix)
 */
exports.distanceMatrix = async (req, res) => {
  try {
    const { origins, destinations, mode } = req.body;

    if (!origins || !destinations) {
      return res.json({
        success: false,
        error_code: 400,
        message: 'origins and destinations are required'
      });
    }

    const GOOGLE_MAPS_API_KEY = await getGoogleMapsApiKey();
    if (!GOOGLE_MAPS_API_KEY) {
      return res.json({ success: false, error_code: 500, message: 'Google Maps API key not configured' });
    }

    // Convertir arrays a formato de Google Maps
    const originsStr = Array.isArray(origins)
      ? origins.map(o => typeof o === 'object' ? `${o.latitude},${o.longitude}` : o).join('|')
      : origins;
    
    const destinationsStr = Array.isArray(destinations)
      ? destinations.map(d => typeof d === 'object' ? `${d.latitude},${d.longitude}` : d).join('|')
      : destinations;

    // Llamar a Google Distance Matrix API
    const url = `https://maps.googleapis.com/maps/api/distancematrix/json?origins=${encodeURIComponent(originsStr)}&destinations=${encodeURIComponent(destinationsStr)}&mode=${mode || 'driving'}&key=${GOOGLE_MAPS_API_KEY}`;
    
    const response = await axios.get(url);

    if (response.data.status === 'OK') {
      res.json({
        success: true,
        origins: response.data.origin_addresses,
        destinations: response.data.destination_addresses,
        rows: response.data.rows.map(row => ({
          elements: row.elements.map(element => ({
            distance: element.distance,
            duration: element.duration,
            status: element.status
          }))
        }))
      });
    } else {
      res.json({
        success: false,
        message: 'Distance matrix calculation failed',
        status: response.data.status
      });
    }

  } catch (error) {
    console.error('Distance matrix error:', error);
    res.status(500).json({
      success: false,
      message: 'Error calculating distance matrix',
      error: error.message
    });
  }
};

module.exports = exports;
