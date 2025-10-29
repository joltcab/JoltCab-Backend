/**
 * Background Check Controller
 * Portado de Base44: backgroundCheck.js
 */

const mongoose = require('mongoose');

exports.requestBackgroundCheck = async (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({ success: false, error: 'Unauthorized' });
    }

    const { driver_email, check_type = 'standard' } = req.body;
    const targetEmail = driver_email || req.user.email;

    console.log('🔍 [BackgroundCheck] Requesting check for:', targetEmail);

    const User = mongoose.model('user');
    const user = await User.findOne({ email: targetEmail });
    if (!user) return res.status(404).json({ success: false, error: 'User not found' });

    const BackgroundCheck = mongoose.model('background_check');
    const check = await BackgroundCheck.create({
      user: user._id,
      check_type,
      status: 'pending',
      requested_at: new Date(),
      requested_by: req.user.id
    });

    console.log('✅ [BackgroundCheck] Check requested:', check._id);

    return res.json({
      success: true,
      check: {
        id: check._id,
        status: 'pending',
        check_type,
        message: 'Background check requested. Results will be available in 24-48 hours.'
      }
    });
  } catch (error) {
    console.error('❌ Background check error:', error);
    return res.status(500).json({ success: false, error: error.message });
  }
};

exports.getBackgroundCheckStatus = async (req, res) => {
  try {
    const { check_id } = req.params;

    const BackgroundCheck = mongoose.model('background_check');
    const check = await BackgroundCheck.findById(check_id);

    if (!check) {
      return res.status(404).json({ success: false, error: 'Check not found' });
    }

    return res.json({
      success: true,
      check: {
        id: check._id,
        status: check.status,
        check_type: check.check_type,
        result: check.result,
        requested_at: check.requested_at,
        completed_at: check.completed_at
      }
    });
  } catch (error) {
    console.error('❌ Get check status error:', error);
    return res.status(500).json({ success: false, error: error.message });
  }
};
