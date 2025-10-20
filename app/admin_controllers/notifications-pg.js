/**
 * NOTIFICATIONS CONTROLLER - PostgreSQL Implementation
 * Multi-channel notification system (push, email, SMS)
 */

const { db } = require('../../db');
const { adminNotifications, users, providers } = require('../../db/schema');
const { eq, and, desc, sql, inArray, gte } = require('drizzle-orm');

/**
 * SEND PUSH NOTIFICATION
 * Route: POST /admin/api/notifications/send
 */
exports.send_push_notification = async (req, res) => {
  try {
    const { notification_type, title, message, user_id, provider_id, send_push, send_email, send_sms } = req.body;

    if (!notification_type || !title || !message) {
      return res.json({ success: false, message: 'Type, title and message required' });
    }

    if (!user_id && !provider_id) {
      return res.json({ success: false, message: 'User ID or Provider ID required' });
    }

    const newNotification = await db.insert(adminNotifications).values({
      type: notification_type,
      title: title,
      message: message,
      userId: user_id || null,
      providerId: provider_id || null,
      isRead: false
    }).returning();

    // TODO: Integrate with push/email/SMS services
    if (send_push) console.log(`Push notification sent: ${title}`);
    if (send_email) console.log(`Email sent: ${title}`);
    if (send_sms) console.log(`SMS sent: ${title}`);

    res.json({
      success: true,
      message: 'Notification sent successfully',
      notification_id: newNotification[0].id,
      sent_via: { push: send_push || false, email: send_email || false, sms: send_sms || false }
    });

  } catch (error) {
    console.error('Send notification error:', error);
    res.json({ success: false, message: 'Server error' });
  }
};

/**
 * SEND MASS NOTIFICATION
 * Route: POST /admin/api/notifications/send_mass
 */
exports.send_mass_notification = async (req, res) => {
  try {
    const { notification_type, title, message, target_type, target_ids, send_push } = req.body;

    if (!notification_type || !title || !message || !target_type) {
      return res.json({ success: false, message: 'Type, title, message and target type required' });
    }

    let recipientIds = [];
    let recipientType = null;

    if (target_type === 'all_users') {
      const allUsers = await db.select({ id: users.id }).from(users);
      recipientIds = allUsers.map(u => u.id);
      recipientType = 'user';
    } else if (target_type === 'all_providers') {
      const allProviders = await db.select({ id: providers.id }).from(providers);
      recipientIds = allProviders.map(p => p.id);
      recipientType = 'provider';
    } else if (target_type === 'specific_users') {
      recipientIds = target_ids || [];
      recipientType = 'user';
    }

    if (recipientIds.length === 0) {
      return res.json({ success: false, message: 'No recipients found' });
    }

    const notifications = recipientIds.map(id => ({
      type: notification_type,
      title: title,
      message: message,
      userId: recipientType === 'user' ? id : null,
      providerId: recipientType === 'provider' ? id : null,
      isRead: false
    }));

    await db.insert(adminNotifications).values(notifications);

    res.json({
      success: true,
      message: `Notification sent to ${recipientIds.length} recipients`,
      recipients_count: recipientIds.length
    });

  } catch (error) {
    console.error('Send mass notification error:', error);
    res.json({ success: false, message: 'Server error' });
  }
};

/**
 * GET ADMIN NOTIFICATIONS
 * Route: POST /admin/api/notifications/list
 */
exports.get_admin_notifications = async (req, res) => {
  try {
    const { page = 1, limit = 50, type, is_read } = req.body;

    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const offset = (pageNum - 1) * limitNum;

    const conditions = [];
    if (type) conditions.push(eq(adminNotifications.type, type));
    if (is_read !== undefined) conditions.push(eq(adminNotifications.isRead, is_read ? true : false));

    let query = db.select().from(adminNotifications);
    if (conditions.length > 0) {
      query = query.where(and(...conditions));
    }

    const notificationsList = await query.orderBy(desc(adminNotifications.createdAt)).limit(limitNum).offset(offset);

    let countQuery = db.select({ count: sql<number>`count(*)` }).from(adminNotifications);
    if (conditions.length > 0) {
      countQuery = countQuery.where(and(...conditions));
    }
    const totalCount = await countQuery;

    const unreadCount = await db.select({ count: sql<number>`count(*)` })
      .from(adminNotifications)
      .where(eq(adminNotifications.isRead, false));

    res.json({
      success: true,
      page: pageNum,
      total: totalCount[0]?.count || 0,
      unread_count: unreadCount[0]?.count || 0,
      notifications: notificationsList
    });

  } catch (error) {
    console.error('Get notifications error:', error);
    res.json({ success: false, message: 'Server error' });
  }
};

module.exports = exports;
