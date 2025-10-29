/**
 * Sync Admin User Controller
 */

const mongoose = require('mongoose');

exports.syncAdminUser = async (req, res) => {
  try {
    if (!req.user || req.user.role !== 'admin') return res.status(403).json({ success: false, error: 'Admin only' });

    const { email, username, first_name, last_name } = req.body;
    const Admin = mongoose.model('admin');
    
    const admin = await Admin.findOneAndUpdate(
      { email },
      { email, username, first_name, last_name, synced_at: new Date() },
      { upsert: true, new: true }
    );

    return res.json({ success: true, admin });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};
