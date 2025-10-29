/**
 * Geocode Address Controller
 * Portado de Base44: geocodeAddress.js
 */

const axios = require('axios');

exports.geocodeAddress = async (req, res) => {
  try {
    const { address, language = 'en' } = req.body;

    if (!address) {
      return res.status(400).json({ success: false, error: 'Address required' });
    }

    console.log('🔍 [Geocode] Geocoding:', address);

    // Intentar con Google Maps si hay API key
    if (process.env.GOOGLE_MAPS_API_KEY) {
      try {
        const response = await axios.get('https://maps.googleapis.com/maps/api/geocode/json', {
          params: { address, key: process.env.GOOGLE_MAPS_API_KEY, language }
        });

        if (response.data.status === 'OK' && response.data.results.length > 0) {
          const result = response.data.results[0];
          console.log('✅ [Geocode] Google Maps succeeded');
          
          return res.json({
            success: true,
            result: {
              formatted_address: result.formatted_address,
              lat: result.geometry.location.lat,
              lng: result.geometry.location.lng,
              place_id: result.place_id
            },
            source: 'google'
          });
        }
      } catch (error) {
        console.log('⚠️ Google Maps failed:', error.message);
      }
    }

    // Fallback a Nominatim (OpenStreetMap)
    try {
      console.log('📡 [Geocode] Trying Nominatim...');
      const response = await axios.get('https://nominatim.openstreetmap.org/search', {
        params: { q: address, format: 'json', addressdetails: '1', limit: '1', 'accept-language': language },
        headers: { 'User-Agent': 'JoltCab/1.0' }
      });

      if (response.data.length > 0) {
        const result = response.data[0];
        console.log('✅ [Geocode] Nominatim succeeded');
        
        return res.json({
          success: true,
          result: {
            formatted_address: result.display_name,
            lat: parseFloat(result.lat),
            lng: parseFloat(result.lon),
            place_id: result.place_id
          },
          source: 'nominatim'
        });
      }
    } catch (error) {
      console.log('⚠️ Nominatim failed:', error.message);
    }

    return res.status(404).json({ success: false, error: 'No results found' });

  } catch (error) {
    console.error('❌ Geocoding error:', error);
    return res.status(500).json({ success: false, error: error.message });
  }
};
