/**
 * Verify Email Controller
 */

const mongoose = require('mongoose');
const crypto = require('crypto');

exports.sendVerification = async (req, res) => {
  try {
    if (!req.user) return res.status(401).json({ success: false, error: 'Unauthorized' });

    const User = mongoose.model('user');
    const user = await User.findById(req.user.id);
    if (user.email_verified) return res.json({ success: true, message: 'Email already verified' });

    const verificationToken = crypto.randomBytes(32).toString('hex');
    user.email_verification_token = crypto.createHash('sha256').update(verificationToken).digest('hex');
    await user.save();

    // TODO: Send verification email
    console.log('Verification token:', verificationToken);

    return res.json({ success: true, message: 'Verification email sent', token: verificationToken });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};

exports.verifyEmail = async (req, res) => {
  try {
    const { token } = req.body;
    if (!token) return res.status(400).json({ success: false, error: 'Token required' });

    const tokenHash = crypto.createHash('sha256').update(token).digest('hex');
    const User = mongoose.model('user');
    const user = await User.findOne({ email_verification_token: tokenHash });

    if (!user) return res.status(400).json({ success: false, error: 'Invalid token' });

    user.email_verified = true;
    user.email_verification_token = undefined;
    await user.save();

    return res.json({ success: true, message: 'Email verified successfully' });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};
