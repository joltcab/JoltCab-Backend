/**
 * Calculate ETA Controller
 */

exports.calculateETA = async (req, res) => {
  try {
    const { driver_location, pickup_location } = req.body;
    if (!driver_location || !pickup_location) return res.status(400).json({ success: false, error: 'Driver and pickup locations required' });

    const R = 6371;
    const dLat = (pickup_location.lat - driver_location.lat) * Math.PI / 180;
    const dLng = (pickup_location.lng - driver_location.lng) * Math.PI / 180;
    const a = Math.sin(dLat/2) * Math.sin(dLat/2) + Math.cos(driver_location.lat * Math.PI / 180) * Math.cos(pickup_location.lat * Math.PI / 180) * Math.sin(dLng/2) * Math.sin(dLng/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    const distance = R * c;

    const avgSpeed = 40; // km/h
    const eta_minutes = Math.ceil((distance / avgSpeed) * 60);

    return res.json({ success: true, eta_minutes, distance_km: distance });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};
