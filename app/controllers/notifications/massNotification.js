/**
 * Mass Notification Controller
 */

const mongoose = require('mongoose');

exports.sendMassNotification = async (req, res) => {
  try {
    if (!req.user || req.user.role !== 'admin') return res.status(403).json({ success: false, error: 'Admin only' });

    const { title, message, user_type = 'all' } = req.body;
    const User = mongoose.model('user');
    const query = user_type === 'all' ? {} : { type: user_type };
    const users = await User.find(query);

    const Notification = mongoose.model('notification');
    const notifications = await Promise.all(users.map(u => 
      Notification.create({ user: u._id, type: 'info', title, message, read: false })
    ));

    return res.json({ success: true, sent: notifications.length });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};
