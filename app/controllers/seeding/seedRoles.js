/**
 * Seed Roles Controller
 */

const mongoose = require('mongoose');

exports.seedRoles = async (req, res) => {
  try {
    const Role = mongoose.model('role');

    const roles = [
      { name: 'passenger', permissions: ['book_ride', 'view_history', 'rate_driver'] },
      { name: 'driver', permissions: ['accept_ride', 'complete_ride', 'view_earnings'] },
      { name: 'admin', permissions: ['all'] },
      { name: 'super_admin', permissions: ['all'] }
    ];

    for (const role of roles) {
      await Role.findOneAndUpdate({ name: role.name }, role, { upsert: true });
    }

    return res.json({ success: true, message: 'Roles seeded', count: roles.length });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};
