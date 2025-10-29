const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const crypto = require('crypto');
const Admin = mongoose.model('admin');
const User = mongoose.model('user');
const Provider = mongoose.model('provider');
const { antiSpamValidation, sanitizeName } = require('../../middleware/anti-spam');

// Secret para JWT (debería estar en .env)
const JWT_SECRET = process.env.JWT_SECRET || 'joltcab_secret_key_2024';

// Middleware para verificar token
const verifyToken = (req, res, next) => {
  const token = req.headers.authorization?.replace('Bearer ', '');
  
  if (!token) {
    return res.status(401).json({ success: false, message: 'No token provided' });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.userId = decoded.id;
    req.userType = decoded.type;
    next();
  } catch (error) {
    return res.status(401).json({ success: false, message: 'Invalid token' });
  }
};

// POST /api/auth/login
router.post('/login', async (req, res) => {
  try {
    const { email, password, identifier, type } = req.body;
    
    // Aceptar tanto 'email' como 'identifier'
    const loginEmail = identifier || email;

    if (!loginEmail || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email and password are required'
      });
    }

    let user = null;
    let userType = type || 'admin';

    // Buscar usuario según el tipo
    if (userType === 'admin') {
      user = await Admin.findOne({ email: loginEmail.toLowerCase() });
    } else if (userType === 'user' || userType === 'passenger') {
      user = await User.findOne({ email: loginEmail.toLowerCase() });
    } else if (userType === 'driver' || userType === 'provider') {
      user = await Provider.findOne({ email: loginEmail.toLowerCase() });
    }

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials'
      });
    }

    // Verificar contraseña (MD5 - compatible con Base44)
    const hashedPassword = crypto
      .createHash('md5')
      .update(password)
      .digest('hex');

    if (user.password !== hashedPassword) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials'
      });
    }

    // Generar token JWT
    const token = jwt.sign(
      {
        id: user._id,
        email: user.email,
        type: userType
      },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    // Respuesta exitosa
    res.json({
      success: true,
      token,
      user: {
        id: user._id,
        email: user.email,
        name: `${user.first_name || ''} ${user.last_name || ''}`.trim(),
        phone: user.phone || '',
        type: userType,
        is_email_verified: user.is_email_verified || false
      }
    });

  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// GET /api/auth/me
router.get('/me', verifyToken, async (req, res) => {
  try {
    let user = null;

    if (req.userType === 'admin') {
      user = await Admin.findById(req.userId).select('-password');
    } else if (req.userType === 'user' || req.userType === 'passenger') {
      user = await User.findById(req.userId).select('-password');
    } else if (req.userType === 'driver' || req.userType === 'provider') {
      user = await Provider.findById(req.userId).select('-password');
    }

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    res.json({
      success: true,
      user: {
        id: user._id,
        email: user.email,
        name: `${user.first_name || ''} ${user.last_name || ''}`.trim(),
        phone: user.phone || '',
        type: req.userType,
        is_email_verified: user.is_email_verified || false
      }
    });

  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// POST /api/auth/logout
router.post('/logout', verifyToken, (req, res) => {
  res.json({
    success: true,
    message: 'Logged out successfully'
  });
});

module.exports = router;
