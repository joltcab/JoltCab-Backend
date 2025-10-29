/**
 * Send Trip Share SMS Controller
 */

const twilio = require('twilio');
let twilioClient = null;
if (process.env.TWILIO_ACCOUNT_SID) {
  twilioClient = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);
}

exports.sendTripShareSMS = async (req, res) => {
  try {
    const { to, ride_id, tracking_url } = req.body;
    if (!to || !ride_id) return res.status(400).json({ success: false, error: 'Phone and ride ID required' });
    if (!twilioClient) return res.status(503).json({ success: false, error: 'SMS not configured' });

    const message = `Track your JoltCab ride: ${tracking_url || `https://joltcab.com/track/${ride_id}`}`;

    const result = await twilioClient.messages.create({
      body: message,
      from: process.env.TWILIO_PHONE_NUMBER,
      to
    });

    return res.json({ success: true, message_sid: result.sid });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};
