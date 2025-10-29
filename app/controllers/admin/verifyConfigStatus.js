/**
 * Verify Config Status Controller
 */

const mongoose = require('mongoose');

exports.verifyConfigStatus = async (req, res) => {
  try {
    const SystemConfig = mongoose.model('system_config');
    const configs = await SystemConfig.find();

    const status = {
      total_configs: configs.length,
      required_configs: ['base_fare', 'per_km_rate', 'commission_rate'],
      missing_configs: [],
      all_configured: true
    };

    for (const key of status.required_configs) {
      if (!configs.find(c => c.key === key)) {
        status.missing_configs.push(key);
        status.all_configured = false;
      }
    }

    return res.json({ success: true, status });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};
