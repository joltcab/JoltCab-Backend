/**
 * Upgrade to Super Admin Controller
 */

const mongoose = require('mongoose');

exports.upgradeToSuperAdmin = async (req, res) => {
  try {
    if (!req.user || req.user.role !== 'admin') return res.status(403).json({ success: false, error: 'Admin only' });

    const { admin_id } = req.params;
    const Admin = mongoose.model('admin');
    const admin = await Admin.findByIdAndUpdate(admin_id, { type: 'super_admin', permissions: ['all'] }, { new: true });

    return res.json({ success: true, admin });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};
