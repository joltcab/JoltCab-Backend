/**
 * Authentication Controller
 * Portado de Base44: authenticateUser.js
 * 
 * Autentica usuarios por email o teléfono
 */

const mongoose = require('mongoose');
const crypto = require('crypto');
const jwt = require('jsonwebtoken');

/**
 * Autenticar usuario
 * POST /api/auth/login
 */
exports.login = async (req, res) => {
  try {
    const { identifier, password } = req.body;

    console.log('🔐 Login attempt for:', identifier);

    // Validación
    if (!identifier || !password) {
      return res.status(400).json({
        success: false,
        error: 'Missing credentials'
      });
    }

    // Buscar usuario por email o teléfono
    const User = mongoose.model('user');
    
    const searchIdentifier = identifier.includes('@')
      ? identifier.toLowerCase().trim()
      : identifier.trim();

    console.log('🔍 Searching for user:', searchIdentifier);

    const user = await User.findOne({
      $or: [
        { email: searchIdentifier },
        { phone: identifier.trim() }
      ]
    });

    console.log('📊 User found:', !!user);

    if (!user) {
      console.log('❌ User not found');
      return res.status(404).json({
        success: false,
        error: 'User not found'
      });
    }

    console.log('👤 User found:', user.email, 'Role:', user.type, 'Status:', user.status);

    // Verificar si tiene contraseña (no es cuenta social)
    if (!user.password) {
      console.log('❌ No password set (social login account)');
      return res.status(400).json({
        success: false,
        error: 'Social login account'
      });
    }

    // Hash de la contraseña proporcionada (SHA-256 para compatibilidad con Base44)
    const hashedPassword = crypto
      .createHash('sha256')
      .update(password)
      .digest('hex');

    console.log('🔐 Password hash generated');
    console.log('🔑 Stored hash:', user.password?.substring(0, 10) + '...');
    console.log('🔑 Provided hash:', hashedPassword.substring(0, 10) + '...');

    // Verificar contraseña
    if (user.password !== hashedPassword) {
      console.log('❌ Password mismatch');
      return res.status(401).json({
        success: false,
        error: 'Invalid password'
      });
    }

    console.log('✅ Password verified');

    // Verificar estado de la cuenta
    if (user.status === 'suspended' || user.status === 'banned') {
      console.log('❌ Account suspended');
      return res.status(403).json({
        success: false,
        error: 'Account suspended',
        status: 'suspended'
      });
    }

    if (user.status === 'pending') {
      console.log('⏳ Account pending');
      return res.status(403).json({
        success: false,
        error: 'Account pending verification',
        status: 'pending',
        email: user.email
      });
    }

    console.log('✅ Login successful');

    // Generar JWT token
    const token = jwt.sign(
      {
        id: user._id,
        email: user.email,
        role: user.type,
        status: user.status
      },
      process.env.JWT_SECRET || 'your-secret-key',
      { expiresIn: '30d' }
    );

    // Actualizar último login
    user.last_login = new Date();
    await user.save();

    // Retornar éxito con token
    return res.json({
      success: true,
      token,
      user: {
        id: user._id,
        email: user.email,
        full_name: user.name,
        phone: user.phone,
        role: user.type,
        status: user.status,
        profile_picture: user.picture
      }
    });

  } catch (error) {
    console.error('❌ Authentication error:', error);
    return res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

/**
 * Verificar token
 * GET /api/auth/me
 */
exports.me = async (req, res) => {
  try {
    const User = mongoose.model('user');
    const user = await User.findById(req.user.id).select('-password');

    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'User not found'
      });
    }

    return res.json({
      success: true,
      user: {
        id: user._id,
        email: user.email,
        full_name: user.name,
        phone: user.phone,
        role: user.type,
        status: user.status,
        profile_picture: user.picture
      }
    });

  } catch (error) {
    console.error('❌ Get user error:', error);
    return res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

/**
 * Logout
 * POST /api/auth/logout
 */
exports.logout = async (req, res) => {
  try {
    // En un sistema JWT stateless, el logout es del lado del cliente
    // Aquí podríamos agregar el token a una blacklist si fuera necesario
    
    return res.json({
      success: true,
      message: 'Logged out successfully'
    });

  } catch (error) {
    console.error('❌ Logout error:', error);
    return res.status(500).json({
      success: false,
      error: error.message
    });
  }
};
