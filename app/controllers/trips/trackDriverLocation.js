/**
 * Track Driver Location Controller
 * Portado de Base44: trackDriverLocation.js
 */

const mongoose = require('mongoose');

exports.updateDriverLocation = async (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({ success: false, error: 'Unauthorized' });
    }

    const { lat, lng, heading, speed } = req.body;

    if (!lat || !lng) {
      return res.status(400).json({ success: false, error: 'Latitude and longitude required' });
    }

    const Provider = mongoose.model('provider');
    const provider = await Provider.findOne({ user: req.user.id });

    if (!provider) {
      return res.status(404).json({ success: false, error: 'Driver not found' });
    }

    provider.current_lat = lat;
    provider.current_lng = lng;
    provider.heading = heading || 0;
    provider.speed = speed || 0;
    provider.location_updated_at = new Date();
    await provider.save();

    return res.json({ success: true, location: { lat, lng, heading, speed } });
  } catch (error) {
    console.error('❌ Update location error:', error);
    return res.status(500).json({ success: false, error: error.message });
  }
};

exports.getDriverLocation = async (req, res) => {
  try {
    const { driver_id } = req.params;

    const Provider = mongoose.model('provider');
    const provider = await Provider.findById(driver_id);

    if (!provider) {
      return res.status(404).json({ success: false, error: 'Driver not found' });
    }

    return res.json({
      success: true,
      location: {
        lat: provider.current_lat,
        lng: provider.current_lng,
        heading: provider.heading,
        speed: provider.speed,
        updated_at: provider.location_updated_at
      }
    });
  } catch (error) {
    console.error('❌ Get location error:', error);
    return res.status(500).json({ success: false, error: error.message });
  }
};
