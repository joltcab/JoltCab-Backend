/**
 * Calculate Route Controller
 */

const axios = require('axios');

exports.calculateRoute = async (req, res) => {
  try {
    const { waypoints } = req.body;
    if (!waypoints || waypoints.length < 2) return res.status(400).json({ success: false, error: 'At least 2 waypoints required' });

    const origin = `${waypoints[0].lat},${waypoints[0].lng}`;
    const destination = `${waypoints[waypoints.length - 1].lat},${waypoints[waypoints.length - 1].lng}`;
    const waypointsStr = waypoints.slice(1, -1).map(w => `${w.lat},${w.lng}`).join('|');

    if (process.env.GOOGLE_MAPS_API_KEY) {
      const params = { origin, destination, key: process.env.GOOGLE_MAPS_API_KEY };
      if (waypointsStr) params.waypoints = waypointsStr;

      const response = await axios.get('https://maps.googleapis.com/maps/api/directions/json', { params });

      if (response.data.status === 'OK') {
        const route = response.data.routes[0];
        return res.json({ success: true, route: { distance: route.legs.reduce((sum, leg) => sum + leg.distance.value, 0) / 1000, duration: route.legs.reduce((sum, leg) => sum + leg.duration.value, 0) / 60, polyline: route.overview_polyline.points } });
      }
    }

    return res.status(404).json({ success: false, error: 'Route not found' });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};
