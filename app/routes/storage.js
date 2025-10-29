/**
 * Storage Routes
 */

const uploadController = require('../controllers/storage/uploadFile');
const authMiddleware = require('../middleware/auth');

module.exports = function(app) {
  app.route('/api/storage/upload')
    .post(authMiddleware.isAuthenticated, uploadController.uploadMiddleware, uploadController.uploadFile);
  
  console.log('✅ Storage routes configured');
};
