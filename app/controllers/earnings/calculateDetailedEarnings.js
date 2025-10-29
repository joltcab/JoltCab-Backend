/**
 * Calculate Detailed Earnings Controller
 */

const mongoose = require('mongoose');

exports.calculateDetailedEarnings = async (req, res) => {
  try {
    if (!req.user) return res.status(401).json({ success: false, error: 'Unauthorized' });

    const { start_date, end_date } = req.body;
    const Request = mongoose.model('request');
    
    const query = { provider: req.user.id, is_trip_completed: 1 };
    if (start_date && end_date) {
      query.created_at = { $gte: new Date(start_date), $lte: new Date(end_date) };
    }

    const rides = await Request.find(query);

    const earnings = {
      total_rides: rides.length,
      gross_earnings: rides.reduce((sum, r) => sum + (r.total_fare || 0), 0),
      commission: rides.reduce((sum, r) => sum + ((r.total_fare || 0) * 0.20), 0),
      net_earnings: 0,
      tips: rides.reduce((sum, r) => sum + (r.tip_amount || 0), 0),
      bonuses: 0,
      by_vehicle_type: {},
      by_day: {}
    };

    earnings.net_earnings = earnings.gross_earnings - earnings.commission + earnings.tips;

    return res.json({ success: true, earnings });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};
