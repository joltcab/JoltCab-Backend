const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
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
    const { email, password, type } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email and password are required'
      });
    }

    let user = null;
    let userType = type || 'admin';

    // Buscar usuario según el tipo
    if (userType === 'admin') {
      user = await Admin.findOne({ email: email.toLowerCase() });
    } else if (userType === 'user' || userType === 'passenger') {
      user = await User.findOne({ email: email.toLowerCase() });
    } else if (userType === 'provider' || userType === 'driver') {
      user = await Provider.findOne({ email: email.toLowerCase() });
    }

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials'
      });
    }

    // Verificar password (asumiendo que tienes un método comparePassword)
    const isValidPassword = await user.comparePassword(password);
    
    if (!isValidPassword) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials'
      });
    }

    // Generar JWT token
    const token = jwt.sign(
      { 
        id: user._id, 
        email: user.email,
        type: userType
      },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    // Preparar datos del usuario
    const userData = {
      id: user._id,
      email: user.email,
      name: user.name || user.first_name + ' ' + user.last_name,
      phone: user.phone,
      type: userType,
      is_approved: user.is_approved,
      is_email_verified: user.is_email_verified,
      profile_image: user.picture || user.profile_image
    };

    res.json({
      success: true,
      token: token,
      user: userData
    });

  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during login'
    });
  }
});

// POST /api/auth/register
router.post('/register', antiSpamValidation, async (req, res) => {
  try {
    const { email, password, name, phone, type } = req.body;

    if (!email || !password || !name) {
      return res.status(400).json({
        success: false,
        message: 'Email, password and name are required'
      });
    }

    const userType = type || 'user';
    let Model = User;

    if (userType === 'provider' || userType === 'driver') {
      Model = Provider;
    }

    // Verificar si el usuario ya existe
    const existingUser = await Model.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'Email already registered'
      });
    }

    // Sanitizar nombre antes de guardar
    const sanitizedName = sanitizeName(name);

    // Crear nuevo usuario
    const newUser = new Model({
      email: email.toLowerCase(),
      password: password, // Asumiendo que el modelo tiene hash automático
      name: sanitizedName,
      phone: phone,
      type: userType
    });

    await newUser.save();

    // Generar token
    const token = jwt.sign(
      { 
        id: newUser._id, 
        email: newUser.email,
        type: userType
      },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    const userData = {
      id: newUser._id,
      email: newUser.email,
      name: newUser.name,
      phone: newUser.phone,
      type: userType
    };

    res.json({
      success: true,
      token: token,
      user: userData
    });

  } catch (error) {
    console.error('Register error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during registration'
    });
  }
});

// GET /api/auth/me - Obtener usuario actual
router.get('/me', verifyToken, async (req, res) => {
  try {
    let user = null;

    if (req.userType === 'admin') {
      user = await Admin.findById(req.userId).select('-password');
    } else if (req.userType === 'user' || req.userType === 'passenger') {
      user = await User.findById(req.userId).select('-password');
    } else if (req.userType === 'provider' || req.userType === 'driver') {
      user = await Provider.findById(req.userId).select('-password');
    }

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    const userData = {
      id: user._id,
      email: user.email,
      name: user.name || user.first_name + ' ' + user.last_name,
      phone: user.phone,
      type: req.userType,
      is_approved: user.is_approved,
      is_email_verified: user.is_email_verified,
      profile_image: user.picture || user.profile_image
    };

    res.json({
      success: true,
      user: userData
    });

  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// POST /api/auth/logout
router.post('/logout', (req, res) => {
  // En JWT no hay logout del lado del servidor
  // El cliente debe eliminar el token
  res.json({
    success: true,
    message: 'Logged out successfully'
  });
});

module.exports = router;
