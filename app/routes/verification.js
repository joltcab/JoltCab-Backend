/**
 * Verification Routes
 * Rutas de verificación portadas de Base44
 */

const uploadController = require('../controllers/verification/uploadDocument');
const verifyAIController = require('../controllers/verification/verifyDocumentAI');
const authMiddleware = require('../middleware/auth');

module.exports = function(app) {
  
  // Upload document
  app.route('/api/verification/upload-document')
    .post(authMiddleware.isAuthenticated, uploadController.uploadDocument);

  // Get user documents
  app.route('/api/verification/documents')
    .get(authMiddleware.isAuthenticated, uploadController.getDocuments);

  // Verify document with AI (admin only)
  app.route('/api/verification/verify-document-ai')
    .post(authMiddleware.isAuthenticated, verifyAIController.verifyDocumentAI);

  console.log('✅ Verification routes configured');
};
