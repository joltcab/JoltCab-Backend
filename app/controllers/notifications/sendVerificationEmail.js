/**
 * Send Verification Email Controller
 */

const nodemailer = require('nodemailer');
const crypto = require('crypto');
const mongoose = require('mongoose');

exports.sendVerificationEmail = async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) return res.status(400).json({ success: false, error: 'Email required' });

    const User = mongoose.model('user');
    const user = await User.findOne({ email });
    if (!user) return res.status(404).json({ success: false, error: 'User not found' });

    const token = crypto.randomBytes(32).toString('hex');
    user.email_verification_token = crypto.createHash('sha256').update(token).digest('hex');
    await user.save();

    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: process.env.SMTP_PORT,
      auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
    });

    const verificationUrl = `${process.env.APP_URL}/verify-email?token=${token}`;

    await transporter.sendMail({
      from: process.env.SMTP_FROM,
      to: email,
      subject: 'Verify Your Email - JoltCab',
      html: `<h1>Verify Your Email</h1><p>Click <a href="${verificationUrl}">here</a> to verify your email.</p>`
    });

    return res.json({ success: true, message: 'Verification email sent' });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};
