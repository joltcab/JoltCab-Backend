/**
 * Detect Zone Controller
 */

const mongoose = require('mongoose');

exports.detectZone = async (req, res) => {
  try {
    const { lat, lng } = req.body;
    if (!lat || !lng) return res.status(400).json({ success: false, error: 'Lat/lng required' });

    const Zone = mongoose.model('zone');
    const zones = await Zone.find({
      'coordinates.lat': { $gte: lat - 0.1, $lte: lat + 0.1 },
      'coordinates.lng': { $gte: lng - 0.1, $lte: lng + 0.1 }
    });

    return res.json({ success: true, zone: zones[0] || null });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};
