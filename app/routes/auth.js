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
  
  // Login
  if (authController && authController.login) {
    app.post('/api/auth/login', authController.login);
  }

  // Get current user
  if (authController && authController.me) {
    app.get('/api/auth/me', authMiddleware.isAuthenticated, authController.me);
  }

  // Logout
  if (authController && authController.logout) {
    app.post('/api/auth/logout', authMiddleware.isAuthenticated, authController.logout);
  }

  // Register as driver
  if (registerController && registerController.registerDriver) {
    app.post('/api/auth/register-driver', authMiddleware.isAuthenticated, registerController.registerDriver);
  }

  // Get driver profile
  if (registerController && registerController.getDriverProfile) {
    app.get('/api/auth/driver-profile', authMiddleware.isAuthenticated, registerController.getDriverProfile);
  }

  // Change password
  if (passwordController && passwordController.changePassword) {
    app.post('/api/auth/change-password', authMiddleware.isAuthenticated, passwordController.changePassword);
  }

  // Reset password request
  if (resetPasswordController && resetPasswordController.requestReset) {
    app.post('/api/auth/reset-password', resetPasswordController.requestReset);
  }

  // Reset password confirm
  if (resetPasswordController && resetPasswordController.confirmReset) {
    app.post('/api/auth/reset-password/confirm', resetPasswordController.confirmReset);
  }

  // Verify email
  if (verifyEmailController && verifyEmailController.verifyEmail) {
    app.post('/api/auth/verify-email', verifyEmailController.verifyEmail);
  }

  // Get user profile
  if (profileController && profileController.getCurrentUser) {
    app.get('/api/auth/profile', authMiddleware.isAuthenticated, profileController.getCurrentUser);
  }

  // Update user profile
  if (profileController && profileController.updateProfile) {
    app.put('/api/auth/profile', authMiddleware.isAuthenticated, profileController.updateProfile);
  }

  // Delete account
  if (profileController && profileController.deleteAccount) {
    app.delete('/api/auth/account', authMiddleware.isAuthenticated, profileController.deleteAccount);
  }

  console.log('✅ Auth routes configured');
};
