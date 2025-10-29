/**
 * Calculate Earnings Controller
 * Portado de Base44: calculateEarnings.js
 */

const mongoose = require('mongoose');

exports.calculateEarnings = async (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({ success: false, error: 'Unauthorized' });
    }

    const { start_date, end_date, driver_email } = req.body;
    const targetEmail = driver_email || req.user.email;

    console.log('💰 [CalculateEarnings] Calculating for:', targetEmail);

    const User = mongoose.model('user');
    const user = await User.findOne({ email: targetEmail });
    if (!user) return res.status(404).json({ success: false, error: 'User not found' });

    const Request = mongoose.model('request');
    const query = {
      provider: user._id,
      is_trip_completed: 1
    };

    if (start_date && end_date) {
      query.created_at = { $gte: new Date(start_date), $lte: new Date(end_date) };
    }

    const rides = await Request.find(query);

    const earnings = {
      total_rides: rides.length,
      total_earnings: rides.reduce((sum, r) => sum + (r.provider_earning || 0), 0),
      total_tips: rides.reduce((sum, r) => sum + (r.tip_amount || 0), 0),
      total_distance_km: rides.reduce((sum, r) => sum + (r.distance || 0), 0),
      average_per_ride: 0
    };

    earnings.average_per_ride = earnings.total_rides > 0 ? earnings.total_earnings / earnings.total_rides : 0;

    console.log('✅ [CalculateEarnings] Calculated:', earnings.total_earnings);

    return res.json({ success: true, earnings });
  } catch (error) {
    console.error('❌ Calculate earnings error:', error);
    return res.status(500).json({ success: false, error: error.message });
  }
};
