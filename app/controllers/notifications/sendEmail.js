/**
 * Send Email Controller
 */

const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: process.env.SMTP_PORT,
  auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
});

exports.sendEmail = async (req, res) => {
  try {
    const { to, subject, html, text } = req.body;
    if (!to || !subject || (!html && !text)) return res.status(400).json({ success: false, error: 'Missing required fields' });

    await transporter.sendMail({ from: process.env.SMTP_FROM, to, subject, html, text });
    return res.json({ success: true, message: 'Email sent' });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};
