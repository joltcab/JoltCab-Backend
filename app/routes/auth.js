/**
 * Authentication Routes
 * Rutas de autenticación portadas de Base44
 */

const authController = require('../controllers/auth/authenticateUser');
const registerController = require('../controllers/auth/registerDriver');
const passwordController = require('../controllers/auth/changePassword');
const resetPasswordController = require('../controllers/auth/resetPassword');
const verifyEmailController = require('../controllers/auth/verifyEmail');
const profileController = require('../controllers/auth/userProfile');
const authMiddleware = require('../middleware/auth');

module.exports = function(app) {
  
  // Login
  app.route('/api/auth/login')
    .post(authController.login);

  // Get current user
  app.route('/api/auth/me')
    .get(authMiddleware.isAuthenticated, authController.me);

  // Logout
  app.route('/api/auth/logout')
    .post(authMiddleware.isAuthenticated, authController.logout);

  // Register as driver
  app.route('/api/auth/register-driver')
    .post(authMiddleware.isAuthenticated, registerDriverController.registerDriver);

  // Get driver profile
  app.route('/api/auth/driver-profile')
    .get(authMiddleware.isAuthenticated, registerController.getDriverProfile);

  // Change password
  app.route('/api/auth/change-password')
    .post(authMiddleware.isAuthenticated, passwordController.changePassword);

  // Forgot password
  app.route('/api/auth/forgot-password')
    .post(passwordController.forgotPassword);

  // Reset password
  app.route('/api/auth/request-reset')
    .post(resetPasswordController.requestReset);
  
  app.route('/api/auth/reset-password')
    .post(resetPasswordController.resetPassword);

  // Verify email
  app.route('/api/auth/send-verification')
    .post(authMiddleware.isAuthenticated, verifyEmailController.sendVerification);
  
  app.route('/api/auth/verify-email')
    .post(verifyEmailController.verifyEmail);

  // User profile
  app.route('/api/auth/update-profile')
    .put(authMiddleware.isAuthenticated, profileController.updateProfile);
  
  app.route('/api/auth/delete-account')
    .delete(authMiddleware.isAuthenticated, profileController.deleteAccount);

  console.log('✅ Auth routes configured');
};
