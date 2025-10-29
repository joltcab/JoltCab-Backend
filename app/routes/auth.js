/**
 * Authentication Routes
 * Rutas de autenticación portadas de Base44
 */

const authController = require('../controllers/auth/authenticate');
const registerDriverController = require('../controllers/auth/registerDriver');
const passwordController = require('../controllers/auth/changePassword');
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
    .get(authMiddleware.isAuthenticated, registerDriverController.getDriverProfile);

  // Change password
  app.route('/api/auth/change-password')
    .post(authMiddleware.isAuthenticated, passwordController.changePassword);

  // Forgot password
  app.route('/api/auth/forgot-password')
    .post(passwordController.forgotPassword);

  // Reset password
  app.route('/api/auth/reset-password')
    .post(passwordController.resetPassword);

  console.log('✅ Auth routes configured');
};
