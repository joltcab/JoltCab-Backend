/**
 * Authentication Routes
 * Rutas de autenticación portadas de Base44
 */

const authController = require('../controllers/auth/authenticate');
const registerController = require('../controllers/auth/registerDriver');
const passwordController = require('../controllers/auth/changePassword');
const resetPasswordController = require('../controllers/auth/resetPassword');
const verifyEmailController = require('../controllers/auth/verifyEmail');
const profileController = require('../controllers/auth/userProfile');
const authMiddleware = require('../middleware/auth');

module.exports = function(app) {
  
  try {
    // Login
    if (authController && typeof authController.login === 'function') {
      app.post('/api/auth/login', authController.login);
    }

    // Get current user
    if (authController && typeof authController.me === 'function') {
      app.get('/api/auth/me', authMiddleware.isAuthenticated, authController.me);
    }

    // Logout
    if (authController && typeof authController.logout === 'function') {
      app.post('/api/auth/logout', authMiddleware.isAuthenticated, authController.logout);
    }

    // Register as driver
    if (registerController && typeof registerController.registerDriver === 'function') {
      app.post('/api/auth/register-driver', authMiddleware.isAuthenticated, registerController.registerDriver);
    }

    // Get driver profile
    if (registerController && typeof registerController.getDriverProfile === 'function') {
      app.get('/api/auth/driver-profile', authMiddleware.isAuthenticated, registerController.getDriverProfile);
    }

    // Change password
    if (passwordController && typeof passwordController.changePassword === 'function') {
      app.post('/api/auth/change-password', authMiddleware.isAuthenticated, passwordController.changePassword);
    }

    // Reset password request
    if (resetPasswordController && typeof resetPasswordController.requestReset === 'function') {
      app.post('/api/auth/reset-password', resetPasswordController.requestReset);
    }

    // Reset password confirm
    if (resetPasswordController && typeof resetPasswordController.confirmReset === 'function') {
      app.post('/api/auth/reset-password/confirm', resetPasswordController.confirmReset);
    }

    // Verify email
    if (verifyEmailController && typeof verifyEmailController.verifyEmail === 'function') {
      app.post('/api/auth/verify-email', verifyEmailController.verifyEmail);
    }

    // Get user profile
    if (profileController && typeof profileController.getCurrentUser === 'function') {
      app.get('/api/auth/profile', authMiddleware.isAuthenticated, profileController.getCurrentUser);
    }

    // Update user profile
    if (profileController && typeof profileController.updateProfile === 'function') {
      app.put('/api/auth/profile', authMiddleware.isAuthenticated, profileController.updateProfile);
    }

    // Delete account
    if (profileController && typeof profileController.deleteAccount === 'function') {
      app.delete('/api/auth/account', authMiddleware.isAuthenticated, profileController.deleteAccount);
    }
  } catch (e) {
    console.log('⚠️ Some auth routes skipped:', e.message);
  }

  console.log('✅ Auth routes configured');
};
