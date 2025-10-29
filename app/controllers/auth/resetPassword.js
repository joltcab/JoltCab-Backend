/**
 * Reset Password Controller
 * Portado de Base44
 */

const mongoose = require('mongoose');
const crypto = require('crypto');
const jwt = require('jsonwebtoken');

exports.requestReset = async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) return res.status(400).json({ success: false, error: 'Email required' });

    const User = mongoose.model('user');
    const user = await User.findOne({ email });
    if (!user) return res.json({ success: true, message: 'If email exists, reset link sent' });

    const resetToken = crypto.randomBytes(32).toString('hex');
    const resetTokenHash = crypto.createHash('sha256').update(resetToken).digest('hex');
    
    user.reset_password_token = resetTokenHash;
    user.reset_password_expires = Date.now() + 3600000; // 1 hour
    await user.save();

    // TODO: Send email with reset link
    console.log('Reset token:', resetToken);

    return res.json({ success: true, message: 'Reset link sent', token: resetToken });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};

exports.resetPassword = async (req, res) => {
  try {
    const { token, new_password } = req.body;
    if (!token || !new_password) return res.status(400).json({ success: false, error: 'Token and password required' });

    const resetTokenHash = crypto.createHash('sha256').update(token).digest('hex');
    const User = mongoose.model('user');
    const user = await User.findOne({
      reset_password_token: resetTokenHash,
      reset_password_expires: { $gt: Date.now() }
    });

    if (!user) return res.status(400).json({ success: false, error: 'Invalid or expired token' });

    const hash = crypto.createHash('sha256').update(new_password).digest('hex');
    user.password = hash;
    user.reset_password_token = undefined;
    user.reset_password_expires = undefined;
    await user.save();

    return res.json({ success: true, message: 'Password reset successful' });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};
