/**
 * NOTIFICATIONS ROUTES - With PostgreSQL Feature Flag
 */

const featureFlags = require('../config/feature-flags');
const notificationsPg = require('../admin_controllers/notifications-pg');
const notificationController = require('../controllers/notifications/sendNotification');
const emailController = require('../controllers/notifications/sendEmail');
const massNotifController = require('../controllers/notifications/massNotification');
const pushController = require('../controllers/notifications/pushNotification');
const authMiddleware = require('../middleware/auth');

module.exports = function(app) {
  
  // ==================== BASE44 PORTED ROUTES ====================
  
  // Send notification (multi-channel)
  app.route('/api/notifications/send')
    .post(notificationController.sendNotification);

  // Send mass notification (admin only)
  app.route('/api/notifications/send-mass')
    .post(authMiddleware.isAuthenticated, notificationController.sendMassNotification);

  // Get user notifications
  app.route('/api/notifications')
    .get(authMiddleware.isAuthenticated, notificationController.getNotifications);

  // Mark notification as read
  app.route('/api/notifications/:id/read')
    .put(authMiddleware.isAuthenticated, notificationController.markAsRead);

  // Send email
  app.route('/api/notifications/send-email')
    .post(authMiddleware.isAuthenticated, emailController.sendEmail);

  // Mass notification
  app.route('/api/notifications/mass')
    .post(authMiddleware.isAuthenticated, massNotifController.sendMassNotification);

  // Push notification
  app.route('/api/notifications/push')
    .post(authMiddleware.isAuthenticated, pushController.sendPush);

  console.log('Notifications routes configured');

  // ==================== ORIGINAL ROUTES ====================
  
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
