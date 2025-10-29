/**
 * Calculate Advanced Fare Controller
 */

const mongoose = require('mongoose');

exports.calculateAdvancedFare = async (req, res) => {
  try {
    const { distance_km, duration_min, vehicle_type = 'standard', surge_multiplier = 1.0, time_of_day } = req.body;
    if (!distance_km || !duration_min) return res.status(400).json({ success: false, error: 'Distance and duration required' });

    const baseFare = 2.50;
    const perKm = vehicle_type === 'premium' ? 1.50 : 1.00;
    const perMin = 0.25;

    let fare = baseFare + (distance_km * perKm) + (duration_min * perMin);
    
    // Time-based pricing
    if (time_of_day) {
      const hour = new Date(time_of_day).getHours();
      if (hour >= 22 || hour < 6) fare *= 1.2; // Night surcharge
      if (hour >= 7 && hour <= 9 || hour >= 17 && hour <= 19) fare *= 1.15; // Rush hour
    }

    fare *= surge_multiplier;
    const tax = fare * 0.10;
    const total = fare + tax;

    return res.json({ success: true, fare: { base: baseFare, distance_cost: distance_km * perKm, time_cost: duration_min * perMin, subtotal: fare, tax, total, surge_multiplier } });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};
