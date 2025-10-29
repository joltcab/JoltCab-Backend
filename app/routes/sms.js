/**
 * SMS Routes
 * Rutas de SMS portadas de Base44
 */

const smsController = require('../controllers/notifications/sendSMS');
const authMiddleware = require('../middleware/auth');

module.exports = function(app) {
  
  // Send SMS
  app.route('/api/sms/send')
    .post(smsController.sendSMS);

  // Send bulk SMS
  app.route('/api/sms/send-bulk')
    .post(authMiddleware.isAuthenticated, smsController.sendBulkSMS);

  console.log('✅ SMS routes configured');
};
