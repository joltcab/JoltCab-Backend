/**
 * Seed System Config Controller
 */

const mongoose = require('mongoose');

exports.seedSystemConfig = async (req, res) => {
  try {
    const SystemConfig = mongoose.model('system_config');

    const configs = [
      { key: 'base_fare', value: '2.50', type: 'number' },
      { key: 'per_km_rate', value: '1.00', type: 'number' },
      { key: 'per_minute_rate', value: '0.25', type: 'number' },
      { key: 'commission_rate', value: '0.20', type: 'number' },
      { key: 'max_search_radius_km', value: '10', type: 'number' },
      { key: 'app_name', value: 'JoltCab', type: 'string' },
      { key: 'support_email', value: 'support@joltcab.com', type: 'string' }
    ];

    for (const config of configs) {
      await SystemConfig.findOneAndUpdate({ key: config.key }, config, { upsert: true });
    }

    return res.json({ success: true, message: 'System config seeded', count: configs.length });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};
