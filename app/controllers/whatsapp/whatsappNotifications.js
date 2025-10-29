/**
 * WhatsApp Notifications Controller
 */

const twilio = require('twilio');
let twilioClient = null;
if (process.env.TWILIO_ACCOUNT_SID) {
  twilioClient = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);
}

exports.sendWhatsAppNotification = async (req, res) => {
  try {
    const { to, message } = req.body;
    if (!to || !message) return res.status(400).json({ success: false, error: 'To and message required' });
    if (!twilioClient) return res.status(503).json({ success: false, error: 'WhatsApp not configured' });

    const result = await twilioClient.messages.create({
      body: message,
      from: process.env.TWILIO_WHATSAPP_NUMBER,
      to: `whatsapp:${to}`
    });

    return res.json({ success: true, message_sid: result.sid });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};
