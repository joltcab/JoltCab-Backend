/**
 * Delete Admin User Controller
 */

const mongoose = require('mongoose');

exports.deleteAdminUser = async (req, res) => {
  try {
    if (!req.user || req.user.role !== 'admin') return res.status(403).json({ success: false, error: 'Admin only' });

    const { admin_id } = req.params;
    const Admin = mongoose.model('admin');
    await Admin.findByIdAndDelete(admin_id);

    return res.json({ success: true, message: 'Admin deleted' });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};
