/**
 * User Profile Controller
 */

const mongoose = require('mongoose');

exports.getCurrentUser = async (req, res) => {
  try {
    if (!req.user) return res.status(401).json({ success: false, error: 'Unauthorized' });

    const User = mongoose.model('user');
    const user = await User.findById(req.user.id).select('-password');

    return res.json({ success: true, user });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};

exports.updateProfile = async (req, res) => {
  try {
    if (!req.user) return res.status(401).json({ success: false, error: 'Unauthorized' });

    const { name, phone, profile_picture } = req.body;
    const User = mongoose.model('user');
    const user = await User.findById(req.user.id);

    if (name) user.name = name;
    if (phone) user.phone = phone;
    if (profile_picture) user.profile_picture = profile_picture;
    
    await user.save();

    return res.json({ success: true, user: { id: user._id, name: user.name, email: user.email, phone: user.phone } });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};

exports.deleteAccount = async (req, res) => {
  try {
    if (!req.user) return res.status(401).json({ success: false, error: 'Unauthorized' });

    const User = mongoose.model('user');
    await User.findByIdAndUpdate(req.user.id, { status: 'deleted', deleted_at: new Date() });

    return res.json({ success: true, message: 'Account deleted successfully' });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};
