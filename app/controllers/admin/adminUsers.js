/**
 * Admin Users Controller
 */

const mongoose = require('mongoose');

exports.listAdminUsers = async (req, res) => {
  try {
    if (!req.user || req.user.role !== 'admin') return res.status(403).json({ success: false, error: 'Admin only' });

    const Admin = mongoose.model('admin');
    const admins = await Admin.find().select('-password');

    return res.json({ success: true, admins });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};

exports.updateAdminUser = async (req, res) => {
  try {
    if (!req.user || req.user.role !== 'admin') return res.status(403).json({ success: false, error: 'Admin only' });

    const { admin_id } = req.params;
    const { first_name, last_name, is_active } = req.body;

    const Admin = mongoose.model('admin');
    const admin = await Admin.findByIdAndUpdate(admin_id, { first_name, last_name, is_active }, { new: true }).select('-password');

    return res.json({ success: true, admin });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};

exports.checkPermission = async (req, res) => {
  try {
    if (!req.user) return res.status(401).json({ success: false, error: 'Unauthorized' });

    const { permission } = req.body;
    const hasPermission = req.user.role === 'admin' || req.user.permissions?.includes(permission);

    return res.json({ success: true, has_permission: hasPermission });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};
