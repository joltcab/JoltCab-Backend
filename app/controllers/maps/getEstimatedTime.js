/**
 * Get Estimated Time Controller
 */

exports.getEstimatedTime = async (req, res) => {
  try {
    const { distance_km, traffic_factor = 1.0 } = req.body;
    if (!distance_km) return res.status(400).json({ success: false, error: 'Distance required' });

    const avgSpeed = 40;
    const baseTime = (distance_km / avgSpeed) * 60;
    const estimated_time_min = Math.ceil(baseTime * traffic_factor);

    return res.json({ success: true, estimated_time_min, distance_km, traffic_factor });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};
