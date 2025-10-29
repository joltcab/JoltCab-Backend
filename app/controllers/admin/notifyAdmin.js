/**
 * Notify Admin Controller
 * Portado de Base44: notifyAdmin.js
 */

const mongoose = require('mongoose');

exports.notifyAdmin = async (req, res) => {
  try {
    const { title, message, type = 'info', data = {} } = req.body;

    if (!title || !message) {
      return res.status(400).json({ success: false, error: 'Title and message required' });
    }

    console.log('🔔 [NotifyAdmin] Notifying admins:', title);

    const Admin = mongoose.model('admin');
    const admins = await Admin.find({ is_active: true });

    const Notification = mongoose.model('notification');
    const notifications = [];

    for (const admin of admins) {
      const notification = await Notification.create({
        user: admin.user,
        type,
        title,
        message,
        data,
        read: false
      });
      notifications.push(notification);
    }

    console.log('✅ [NotifyAdmin] Notified', admins.length, 'admins');

    return res.json({ success: true, notified: admins.length, notifications: notifications.map(n => n._id) });
  } catch (error) {
    console.error('❌ Notify admin error:', error);
    return res.status(500).json({ success: false, error: error.message });
  }
};
