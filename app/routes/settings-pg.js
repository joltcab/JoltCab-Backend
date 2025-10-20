/**
 * SETTINGS ROUTES - PostgreSQL Implementation
 */

const featureFlags = require('../config/feature-flags');
const settingsPg = require('../admin_controllers/settings-pg');

module.exports = function(app) {
  
  app.post('/admin/api/settings_pg/list', (req, res) => {
    if (featureFlags.usesPostgreSQL('SETTINGS_PG')) {
      return settingsPg.get_all_settings(req, res);
    }
    res.json({ success: false, message: 'Settings require PostgreSQL. Set FEATURE_SETTINGS_PG=true in .env' });
  });

  app.post('/admin/api/settings_pg/get', (req, res) => {
    if (featureFlags.usesPostgreSQL('SETTINGS_PG')) {
      return settingsPg.get_setting_by_key(req, res);
    }
    res.json({ success: false, message: 'Settings require PostgreSQL. Set FEATURE_SETTINGS_PG=true in .env' });
  });

  app.post('/admin/api/settings_pg/update', (req, res) => {
    if (featureFlags.usesPostgreSQL('SETTINGS_PG')) {
      return settingsPg.update_setting(req, res);
    }
    res.json({ success: false, message: 'Settings require PostgreSQL. Set FEATURE_SETTINGS_PG=true in .env' });
  });

  app.post('/admin/api/settings_pg/bulk_update', (req, res) => {
    if (featureFlags.usesPostgreSQL('SETTINGS_PG')) {
      return settingsPg.bulk_update_settings(req, res);
    }
    res.json({ success: false, message: 'Settings require PostgreSQL. Set FEATURE_SETTINGS_PG=true in .env' });
  });

};
