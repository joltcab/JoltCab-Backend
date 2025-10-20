/**
 * NOTIFICATIONS ROUTES - With PostgreSQL Feature Flag
 */

const featureFlags = require('../config/feature-flags');
const notificationsPg = require('../admin_controllers/notifications-pg');

module.exports = function(app) {
  
  app.post('/admin/api/notifications/send', (req, res) => {
    if (featureFlags.usesPostgreSQL('NOTIFICATIONS_PG')) {
      return notificationsPg.send_push_notification(req, res);
    }
    res.json({ success: false, message: 'Notifications require PostgreSQL. Set FEATURE_NOTIFICATIONS_PG=true in .env' });
  });

  app.post('/admin/api/notifications/send_mass', (req, res) => {
    if (featureFlags.usesPostgreSQL('NOTIFICATIONS_PG')) {
      return notificationsPg.send_mass_notification(req, res);
    }
    res.json({ success: false, message: 'Notifications require PostgreSQL. Set FEATURE_NOTIFICATIONS_PG=true in .env' });
  });

  app.post('/admin/api/notifications/list', (req, res) => {
    if (featureFlags.usesPostgreSQL('NOTIFICATIONS_PG')) {
      return notificationsPg.get_admin_notifications(req, res);
    }
    res.json({ success: false, message: 'Notifications require PostgreSQL. Set FEATURE_NOTIFICATIONS_PG=true in .env' });
  });

};
