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
  if (notificationController && notificationController.sendNotification) {
    app.post('/api/notifications/send', notificationController.sendNotification);
  }

  // Get user notifications
  if (notificationController && notificationController.getNotifications) {
    app.get('/api/notifications', authMiddleware.isAuthenticated, notificationController.getNotifications);
  }

  // Mark notification as read
  if (notificationController && notificationController.markAsRead) {
    app.put('/api/notifications/:id/read', authMiddleware.isAuthenticated, notificationController.markAsRead);
  }

  // Send email
  if (emailController && emailController.sendEmail) {
    app.post('/api/notifications/send-email', authMiddleware.isAuthenticated, emailController.sendEmail);
  }

  // Mass notification
  if (massNotifController && massNotifController.sendMassNotification) {
    app.post('/api/notifications/mass', authMiddleware.isAuthenticated, massNotifController.sendMassNotification);
  }

  // Push notification
  if (pushController && pushController.sendPush) {
    app.post('/api/notifications/push', authMiddleware.isAuthenticated, pushController.sendPush);
  }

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
