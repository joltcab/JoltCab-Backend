/**
 * Admin Login Controller
 * Portado de Base44: adminLogin.js
 */

const mongoose = require('mongoose');
const crypto = require('crypto');
const jwt = require('jsonwebtoken');

exports.adminLogin = async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({ success: false, error: 'Username and password required' });
    }

    console.log('🔐 [AdminLogin] Login attempt:', username);

    // Hash password (MD5 for compatibility)
    const hash = crypto.createHash('md5').update(password).digest('hex');

    // Find admin
    const Admin = mongoose.model('admin');
    const admin = await Admin.findOne({
      $or: [{ username }, { email: username }]
    });

    if (!admin) {
      return res.status(401).json({ success: false, error: 'Email or username not registered' });
    }

    // Verify password
    if (admin.password !== hash) {
      return res.status(401).json({ success: false, error: 'Wrong password' });
    }

    // Check if active
    if (!admin.is_active) {
      return res.status(403).json({ success: false, error: 'Account suspended' });
    }

    // Update last login
    admin.last_login = new Date();
    await admin.save();

    // Generate JWT
    const token = jwt.sign(
      { id: admin._id, email: admin.email, role: 'admin' },
      process.env.JWT_SECRET || 'secret',
      { expiresIn: '24h' }
    );

    console.log('✅ [AdminLogin] Login successful');

    return res.json({
      success: true,
      token,
      admin: {
        id: admin._id,
        username: admin.username,
        email: admin.email,
        first_name: admin.first_name,
        last_name: admin.last_name
      }
    });

  } catch (error) {
    console.error('❌ Admin login error:', error);
    return res.status(500).json({ success: false, error: error.message });
  }
};
