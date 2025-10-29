/**
 * Send Test Email Controller
 */

const nodemailer = require('nodemailer');

exports.sendTestEmail = async (req, res) => {
  try {
    const { to } = req.body;
    if (!to) return res.status(400).json({ success: false, error: 'Recipient required' });

    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: process.env.SMTP_PORT,
      auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
    });

    await transporter.sendMail({
      from: process.env.SMTP_FROM,
      to,
      subject: 'Test Email from JoltCab',
      html: '<h1>Test Email</h1><p>This is a test email from JoltCab.</p>'
    });

    return res.json({ success: true, message: 'Test email sent' });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};
