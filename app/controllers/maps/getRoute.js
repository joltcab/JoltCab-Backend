/**
 * Get Route Controller
 */

const axios = require('axios');

exports.getRoute = async (req, res) => {
  try {
    const { origin, destination } = req.body;
    if (!origin || !destination) return res.status(400).json({ success: false, error: 'Origin and destination required' });

    if (process.env.GOOGLE_MAPS_API_KEY) {
      const response = await axios.get('https://maps.googleapis.com/maps/api/directions/json', {
        params: { origin: `${origin.lat},${origin.lng}`, destination: `${destination.lat},${destination.lng}`, key: process.env.GOOGLE_MAPS_API_KEY }
      });

      if (response.data.status === 'OK') {
        const route = response.data.routes[0];
        return res.json({ success: true, route: { distance: route.legs[0].distance, duration: route.legs[0].duration, polyline: route.overview_polyline.points } });
      }
    }

    return res.status(404).json({ success: false, error: 'Route not found' });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};
