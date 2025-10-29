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
  
  try {
    if (notificationController && typeof notificationController.sendNotification === 'function') {
      app.post('/api/notifications/send', notificationController.sendNotification);
    }
    if (notificationController && typeof notificationController.getNotifications === 'function') {
      app.get('/api/notifications', authMiddleware.isAuthenticated, notificationController.getNotifications);
    }
    if (notificationController && typeof notificationController.markAsRead === 'function') {
      app.put('/api/notifications/:id/read', authMiddleware.isAuthenticated, notificationController.markAsRead);
    }
    if (emailController && typeof emailController.sendEmail === 'function') {
      app.post('/api/notifications/send-email', authMiddleware.isAuthenticated, emailController.sendEmail);
    }
    if (massNotifController && typeof massNotifController.sendMassNotification === 'function') {
      app.post('/api/notifications/mass', authMiddleware.isAuthenticated, massNotifController.sendMassNotification);
    }
    if (pushController && typeof pushController.sendPush === 'function') {
      app.post('/api/notifications/push', authMiddleware.isAuthenticated, pushController.sendPush);
    }
  } catch (e) {
    console.log('⚠️ Some Base44 notification routes skipped:', e.message);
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
