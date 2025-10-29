/**
 * Verification Routes
 * Rutas de verificación portadas de Base44
 */

const uploadController = require('../controllers/verification/uploadDocument');
const verifyAIController = require('../controllers/verification/verifyDocumentAI');
const backgroundCheckController = require('../controllers/verification/backgroundCheck');
const vehicleAgeController = require('../controllers/verification/validateVehicleAge');
const selfieIDController = require('../controllers/verification/verifySelfieID');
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

  // Background check
  app.route('/api/verification/background-check')
    .post(authMiddleware.isAuthenticated, backgroundCheckController.requestBackgroundCheck);
  
  app.route('/api/verification/background-check/:check_id')
    .get(authMiddleware.isAuthenticated, backgroundCheckController.getBackgroundCheckStatus);

  // Validate vehicle age
  app.route('/api/verification/validate-vehicle-age')
    .post(vehicleAgeController.validateVehicleAge);

  // Verify selfie with ID
  app.route('/api/verification/verify-selfie-id')
    .post(authMiddleware.isAuthenticated, selfieIDController.verifySelfieID);

  console.log('✅ Verification routes configured');
};
