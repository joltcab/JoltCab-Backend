/**
 * REPORTS ROUTES - With PostgreSQL Feature Flag
 */

const featureFlags = require('../config/feature-flags');
const reportsPg = require('../admin_controllers/reports-pg');

module.exports = function(app) {
  
  // Revenue Report
  app.post('/admin/api/reports/revenue', (req, res) => {
    if (featureFlags.usesPostgreSQL('REPORTS_PG')) {
      return reportsPg.get_revenue_report(req, res);
    }
    res.json({ success: false, message: 'Revenue reports require PostgreSQL. Set FEATURE_REPORTS_PG=true in .env' });
  });

  // Real-time Dashboard
  app.post('/admin/api/reports/realtime', (req, res) => {
    if (featureFlags.usesPostgreSQL('REPORTS_PG')) {
      return reportsPg.get_realtime_dashboard(req, res);
    }
    res.json({ success: false, message: 'Realtime dashboard requires PostgreSQL. Set FEATURE_REPORTS_PG=true in .env' });
  });

};
