/**
 * EJEMPLO DE MIGRACIÓN DE CONTROLADOR: MongoDB → PostgreSQL
 * 
 * Este archivo muestra la migración completa de funciones de registro
 * y login de usuarios desde Mongoose/MongoDB a Drizzle/PostgreSQL.
 * 
 * ANTES: user_controllers/user.js (MongoDB)
 * DESPUÉS: Este archivo (PostgreSQL)
 */

const { 
  findUserByEmail, 
  findUserByPhone, 
  createUser,
  hashPassword,
  comparePassword,
  generateReferralCode,
  generateToken,
  findCountryByName,
  findCityByName
} = require('../db/auth-helpers');

// ============================================
// REGISTRO DE USUARIO - VERSIÓN MIGRADA
// ============================================

/**
 * ANTES (MongoDB):
 * - User.findOne({ email }) con callbacks/promises
 * - new User().save() para crear
 * - Bcrypt manual
 * - Sin async/await consistente
 * 
 * DESPUÉS (PostgreSQL):
 * - findUserByEmail() helper
 * - createUser() helper
 * - hashPassword() helper
 * - Async/await completo
 */
async function user_register_post(req, res, next) {
  try {
    // 1. Validar y limpiar email
    let email = req.body.email;
    if (email && email !== undefined) {
      email = email.trim().toLowerCase();
    } else {
      email = "";
    }

    // 2. Verificar si el email ya existe (si se proporcionó)
    if (email) {
      const existingUserByEmail = await findUserByEmail(email);
      if (existingUserByEmail) {
        return res.status(400).json({
          success: false,
          error_code: 201,
          message: 'Email already in use',
          error: 'EMAIL_IN_USE'
        });
      }
    }

    // 3. Verificar si el teléfono ya existe
    const phone = req.body.phone;
    const countryPhoneCode = req.body.country_phone_code;

    if (!phone || !countryPhoneCode) {
      return res.status(400).json({
        success: false,
        error_code: 202,
        message: 'Phone and country code are required',
        error: 'PHONE_REQUIRED'
      });
    }

    const existingUserByPhone = await findUserByPhone(phone, countryPhoneCode);
    if (existingUserByPhone) {
      return res.status(400).json({
        success: false,
        error_code: 203,
        message: 'Phone number already in use',
        error: 'PHONE_IN_USE'
      });
    }

    // 4. Hashear la contraseña
    if (!req.body.password) {
      return res.status(400).json({
        success: false,
        error_code: 204,
        message: 'Password is required',
        error: 'PASSWORD_REQUIRED'
      });
    }

    const hashedPassword = await hashPassword(req.body.password);

    // 5. Generar código de referido
    const referralCode = generateReferralCode(8);

    // 6. Generar token de sesión
    const sessionToken = generateToken(32);

    // 7. Parsear país y ciudad (mantiene lógica original)
    const code = req.body.country_phone_code;
    const codeName = code.split(' ');
    const countryCode = codeName[0];
    let countryName = "";

    for (let i = 1; i <= (codeName.length) - 1; i++) {
      countryName = countryName + " " + codeName[i];
    }
    countryName = countryName.substr(1);

    // 8. Buscar país y ciudad en PostgreSQL
    const country = await findCountryByName(countryName);
    const city = req.body.city ? await findCityByName(req.body.city) : null;

    // 9. Crear el usuario en PostgreSQL
    const newUser = await createUser({
      email: email,
      phone: phone,
      countryPhoneCode: countryPhoneCode,
      firstName: req.body.first_name || '',
      lastName: req.body.last_name || '',
      password: hashedPassword,
      refferalCode: referralCode, // Mantiene el typo original
      token: sessionToken,
      country: countryName,
      city: req.body.city || '',
      address: req.body.address || '',
      zipcode: req.body.zipcode || '',
      loginBy: 'manual',
      userType: 0, // Usuario regular
      isApproved: 1, // Aprobado por defecto
      isReferral: req.body.is_referral === "1" ? 1 : 0,
      walletCurrencyCode: country ? country.currencycode : '',
      deviceType: req.body.device_type || '',
      deviceToken: req.body.device_token || '',
      deviceTimezone: req.body.device_timezone || ''
    });

    // 10. Guardar en sesión (si usas sessions)
    req.session.user = newUser;

    // 11. Respuesta exitosa
    res.json({
      success: true,
      message: 'User registered successfully',
      user: {
        id: newUser.id,
        uniqueId: newUser.uniqueId,
        firstName: newUser.firstName,
        lastName: newUser.lastName,
        email: newUser.email,
        phone: newUser.phone,
        token: newUser.token,
        referralCode: newUser.refferalCode
      }
    });

  } catch (error) {
    console.error('Registration error:', error);
    
    res.status(500).json({
      success: false,
      error_code: 500,
      message: 'Internal server error during registration',
      error: process.env.NODE_ENV === 'development' ? error.message : 'SERVER_ERROR'
    });
  }
}

// ============================================
// LOGIN DE USUARIO - VERSIÓN MIGRADA
// ============================================

/**
 * ANTES (MongoDB):
 * - User.findOne({ email }) o User.findOne({ phone })
 * - bcrypt.compare con callbacks
 * - Múltiples niveles de anidación
 * 
 * DESPUÉS (PostgreSQL):
 * - findUserByEmail() o findUserByPhone()
 * - comparePassword() helper
 * - Código plano con async/await
 */
async function user_login_post(req, res, next) {
  try {
    const { email, phone, country_phone_code, password, device_type, device_token } = req.body;

    // 1. Validar que se proporcionó email O teléfono
    if (!email && !phone) {
      return res.status(400).json({
        success: false,
        error_code: 301,
        message: 'Email or phone is required',
        error: 'CREDENTIALS_REQUIRED'
      });
    }

    if (!password) {
      return res.status(400).json({
        success: false,
        error_code: 302,
        message: 'Password is required',
        error: 'PASSWORD_REQUIRED'
      });
    }

    // 2. Buscar usuario por email o teléfono
    let user = null;

    if (email) {
      const cleanEmail = email.trim().toLowerCase();
      user = await findUserByEmail(cleanEmail);
    } else if (phone && country_phone_code) {
      user = await findUserByPhone(phone, country_phone_code);
    } else {
      return res.status(400).json({
        success: false,
        error_code: 303,
        message: 'Country phone code is required when using phone',
        error: 'COUNTRY_CODE_REQUIRED'
      });
    }

    // 3. Verificar si el usuario existe
    if (!user) {
      return res.status(401).json({
        success: false,
        error_code: 304,
        message: 'User not found',
        error: 'USER_NOT_FOUND'
      });
    }

    // 4. Verificar si el usuario está aprobado
    if (user.isApproved !== 1) {
      return res.status(403).json({
        success: false,
        error_code: 305,
        message: 'Account is not approved',
        error: 'ACCOUNT_NOT_APPROVED'
      });
    }

    // 5. Verificar la contraseña
    const isPasswordValid = await comparePassword(password, user.password);

    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        error_code: 306,
        message: 'Invalid password',
        error: 'INVALID_PASSWORD'
      });
    }

    // 6. Actualizar token y dispositivo si se proporcionaron
    if (device_token && device_type) {
      const { updateUserDevice } = require('../db/auth-helpers');
      await updateUserDevice(user.id, device_token, device_type);
    }

    // 7. Guardar en sesión
    req.session.user = user;

    // 8. Respuesta exitosa
    res.json({
      success: true,
      message: 'Login successful',
      user: {
        id: user.id,
        uniqueId: user.uniqueId,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        phone: user.phone,
        token: user.token,
        picture: user.picture,
        wallet: user.wallet,
        walletCurrencyCode: user.walletCurrencyCode
      }
    });

  } catch (error) {
    console.error('Login error:', error);
    
    res.status(500).json({
      success: false,
      error_code: 500,
      message: 'Internal server error during login',
      error: process.env.NODE_ENV === 'development' ? error.message : 'SERVER_ERROR'
    });
  }
}

// ============================================
// OBTENER PERFIL DE USUARIO - VERSIÓN MIGRADA
// ============================================

/**
 * ANTES (MongoDB):
 * - User.findById(userId)
 * 
 * DESPUÉS (PostgreSQL):
 * - Direct query con Drizzle
 */
async function get_user_profile(req, res, next) {
  try {
    const { db } = require('../db');
    const { users } = require('../db/schema');
    const { eq } = require('drizzle-orm');

    const userId = req.params.userId || req.user?.id;

    if (!userId) {
      return res.status(400).json({
        success: false,
        error_code: 401,
        message: 'User ID is required',
        error: 'USER_ID_REQUIRED'
      });
    }

    // Buscar usuario por ID
    const user = await db
      .select()
      .from(users)
      .where(eq(users.id, parseInt(userId)))
      .limit(1);

    if (!user || user.length === 0) {
      return res.status(404).json({
        success: false,
        error_code: 404,
        message: 'User not found',
        error: 'USER_NOT_FOUND'
      });
    }

    const userData = user[0];

    // Devolver perfil (sin contraseña)
    res.json({
      success: true,
      user: {
        id: userData.id,
        uniqueId: userData.uniqueId,
        firstName: userData.firstName,
        lastName: userData.lastName,
        email: userData.email,
        phone: userData.phone,
        countryPhoneCode: userData.countryPhoneCode,
        picture: userData.picture,
        wallet: userData.wallet,
        walletCurrencyCode: userData.walletCurrencyCode,
        homeAddress: userData.homeAddress,
        workAddress: userData.workAddress,
        totalRequest: userData.totalRequest,
        completedRequest: userData.completedRequest,
        cancelledRequest: userData.cancelledRequest,
        rate: userData.rate,
        rateCount: userData.rateCount,
        createdAt: userData.createdAt
      }
    });

  } catch (error) {
    console.error('Get profile error:', error);
    
    res.status(500).json({
      success: false,
      error_code: 500,
      message: 'Internal server error getting profile',
      error: process.env.NODE_ENV === 'development' ? error.message : 'SERVER_ERROR'
    });
  }
}

// ============================================
// COMPARACIÓN: ANTES vs DESPUÉS
// ============================================

/*
ANTES (MongoDB):
---------------
✗ Código anidado con callbacks
✗ Promesas mezcladas con callbacks
✗ Múltiples niveles de .then()
✗ Bcrypt manual en cada lugar
✗ Nombres de campos snake_case inconsistentes
✗ Validaciones esparcidas
✗ Manejo de errores inconsistente

DESPUÉS (PostgreSQL):
--------------------
✓ Código plano con async/await
✓ Funciones helper reutilizables
✓ Try/catch consistente
✓ Validaciones centralizadas
✓ Nombres camelCase (schema Drizzle)
✓ Códigos de error estandarizados
✓ Respuestas JSON consistentes
✓ TypeScript-ready (tipos en schema)

VENTAJAS ADICIONALES:
--------------------
✓ Mejor performance (PostgreSQL)
✓ Integridad referencial (Foreign Keys)
✓ Transacciones ACID
✓ Índices optimizados
✓ Migraciones controladas
✓ Facilita testing
✓ Code splitting más fácil
✓ Menos dependencias (no Mongoose)
*/

// ============================================
// EXPORTAR FUNCIONES
// ============================================

module.exports = {
  user_register_post,
  user_login_post,
  get_user_profile
};
