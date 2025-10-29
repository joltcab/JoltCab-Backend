/**
 * Push Notification Controller
 */

const admin = require('firebase-admin');

exports.sendPush = async (req, res) => {
  try {
    const { token, title, body, data } = req.body;
    if (!token || !title) return res.status(400).json({ success: false, error: 'Token and title required' });

    const message = { notification: { title, body }, data, token };
    const response = await admin.messaging().send(message);
    
    return res.json({ success: true, message_id: response });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};
