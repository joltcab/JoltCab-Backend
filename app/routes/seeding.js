/**
 * Seeding Routes
 */

const systemConfigController = require('../controllers/seeding/seedSystemConfig');
const emailTemplatesController = require('../controllers/seeding/seedEmailTemplates');
const smsTemplatesController = require('../controllers/seeding/seedSMSTemplates');

module.exports = function(app) {
  app.route('/api/seed/system-config')
    .post(systemConfigController.seedSystemConfig);

  app.route('/api/seed/email-templates')
    .post(emailTemplatesController.seedEmailTemplates);

  app.route('/api/seed/sms-templates')
    .post(smsTemplatesController.seedSMSTemplates);
  
  console.log('✅ Seeding routes configured');
};
