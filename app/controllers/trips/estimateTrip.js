/**
 * Estimate Trip Controller
 */

exports.estimateTrip = async (req, res) => {
  try {
    const { pickup, dropoff, vehicle_type = 'standard' } = req.body;
    if (!pickup || !dropoff) return res.status(400).json({ success: false, error: 'Pickup and dropoff required' });

    const R = 6371;
    const dLat = (dropoff.lat - pickup.lat) * Math.PI / 180;
    const dLng = (dropoff.lng - pickup.lng) * Math.PI / 180;
    const a = Math.sin(dLat/2) * Math.sin(dLat/2) + Math.cos(pickup.lat * Math.PI / 180) * Math.cos(dropoff.lat * Math.PI / 180) * Math.sin(dLng/2) * Math.sin(dLng/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    const distance_km = R * c;

    const avgSpeed = 40;
    const duration_min = Math.ceil((distance_km / avgSpeed) * 60);

    const baseFare = 2.50;
    const perKm = vehicle_type === 'premium' ? 1.50 : 1.00;
    const perMin = 0.25;
    const estimated_fare = baseFare + (distance_km * perKm) + (duration_min * perMin);

    return res.json({ success: true, estimate: { distance_km, duration_min, estimated_fare, vehicle_type } });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};
