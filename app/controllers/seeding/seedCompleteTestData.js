/**
 * Seed Complete Test Data Controller
 */

const mongoose = require('mongoose');

exports.seedCompleteTestData = async (req, res) => {
  try {
    // Seed users
    const User = mongoose.model('user');
    await User.create([
      { email: 'passenger@test.com', name: 'Test Passenger', type: 'passenger' },
      { email: 'driver@test.com', name: 'Test Driver', type: 'driver' }
    ]);

    // Seed system config
    const SystemConfig = mongoose.model('system_config');
    await SystemConfig.create([
      { key: 'base_fare', value: '2.50', type: 'number' },
      { key: 'per_km_rate', value: '1.00', type: 'number' }
    ]);

    return res.json({ success: true, message: 'Test data seeded' });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};
