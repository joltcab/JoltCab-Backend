/**
 * SUPPORT ROUTES - With PostgreSQL Feature Flag
 */

const featureFlags = require('../config/feature-flags');
const supportPg = require('../admin_controllers/support-pg');

module.exports = function(app) {
  
  app.post('/admin/api/support/create', (req, res) => {
    if (featureFlags.usesPostgreSQL('SUPPORT_PG')) {
      return supportPg.create_ticket(req, res);
    }
    res.json({ success: false, message: 'Support requires PostgreSQL. Set FEATURE_SUPPORT_PG=true in .env' });
  });

  app.post('/admin/api/support/list', (req, res) => {
    if (featureFlags.usesPostgreSQL('SUPPORT_PG')) {
      return supportPg.list_tickets(req, res);
    }
    res.json({ success: false, message: 'Support requires PostgreSQL. Set FEATURE_SUPPORT_PG=true in .env' });
  });

  app.post('/admin/api/support/update_status', (req, res) => {
    if (featureFlags.usesPostgreSQL('SUPPORT_PG')) {
      return supportPg.update_ticket_status(req, res);
    }
    res.json({ success: false, message: 'Support requires PostgreSQL. Set FEATURE_SUPPORT_PG=true in .env' });
  });

};
