/**
 * Authentication Routes
 * Rutas de autenticación portadas de Base44
 */

const authController = require('../controllers/auth/authenticate');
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

  console.log('✅ Auth routes configured');
};
