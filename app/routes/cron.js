var cron = require('../../app/controllers/cron'); // include cron controller ////
var scheduledRidesController = require('../controllers/cron/scheduledRides');

module.exports = function (app) {

  // ==================== BASE44 PORTED ====================
  
  // Process scheduled rides (for testing/manual trigger)
  app.route('/api/cron/process-scheduled-rides')
    .get(scheduledRidesController.processScheduledRidesEndpoint);

  console.log('✅ Cron routes configured');
};



