/**
 * Update Driver Location Controller
 */

const mongoose = require('mongoose');

exports.updateLocation = async (req, res) => {
  try {
    if (!req.user) return res.status(401).json({ success: false, error: 'Unauthorized' });

    const { lat, lng, heading = 0, speed = 0 } = req.body;
    if (!lat || !lng) return res.status(400).json({ success: false, error: 'Lat/lng required' });

    const Provider = mongoose.model('provider');
    await Provider.findOneAndUpdate(
      { user: req.user.id },
      { current_lat: lat, current_lng: lng, heading, speed, location_updated_at: new Date() }
    );

    return res.json({ success: true, location: { lat, lng, heading, speed } });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};
