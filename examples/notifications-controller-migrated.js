/**
 * NOTIFICATIONS CONTROLLER - PostgreSQL/Drizzle Migration Examples
 * 
 * This file demonstrates migration of 6 notification functions:
 * 1. send_push_notification - Send push notification to user/provider
 * 2. send_mass_notification - Send notification to multiple users
 * 3. get_admin_notifications - Get admin dashboard notifications
 * 4. mark_notification_read - Mark notification as read
 * 5. get_notification_history - Get notification history with filters
 * 6. delete_old_notifications - Clean up old notifications
 * 
 * Pattern: Real-time notifications and admin alerts system
 */

const { db } = require('../db');
const { 
  adminNotifications, users, providers, trips
} = require('../db/schema');
const { eq, and, desc, sql, inArray, gte, lte } = require('drizzle-orm');

/**
 * SEND PUSH NOTIFICATION
 * 
 * Send push notification to specific user or provider
 */
exports.send_push_notification = async (req, res) => {
  try {
    const {
      notification_type,
      title,
      message,
      user_id,
      provider_id,
      trip_id,
      send_push,
      send_email,
      send_sms
    } = req.body;

    if (!notification_type || !title || !message) {
      return res.json({
        success: false,
        message: 'Notification type, title and message are required'
      });
    }

    if (!user_id && !provider_id) {
      return res.json({
        success: false,
        message: 'User ID or Provider ID required'
      });
    }

    // Create notification record
    const newNotification = await db.insert(adminNotifications).values({
      type: notification_type,
      title: title,
      message: message,
      userId: user_id || null,
      providerId: provider_id || null,
      tripId: trip_id || null,
      isRead: false
    }).returning();

    // TODO: Integrate with push notification service (Firebase, OneSignal, etc.)
    if (send_push) {
      // Send push notification
      console.log(`Push notification sent: ${title}`);
    }

    // TODO: Integrate with email service
    if (send_email) {
      // Send email notification
      console.log(`Email notification sent: ${title}`);
    }

    // TODO: Integrate with SMS service (Twilio)
    if (send_sms) {
      // Send SMS notification
      console.log(`SMS notification sent: ${title}`);
    }

    res.json({
      success: true,
      message: 'Notification sent successfully',
      notification_id: newNotification[0].id,
      sent_via: {
        push: send_push || false,
        email: send_email || false,
        sms: send_sms || false
      }
    });

  } catch (error) {
    console.error('Send notification error:', error);
    res.json({
      success: false,
      message: 'Server error while sending notification'
    });
  }
};

/**
 * SEND MASS NOTIFICATION
 * 
 * Send notification to multiple users/providers
 */
exports.send_mass_notification = async (req, res) => {
  try {
    const {
      notification_type,
      title,
      message,
      target_type, // 'all_users', 'all_providers', 'specific_users', 'specific_providers'
      target_ids, // Array of user/provider IDs if specific
      send_push,
      send_email,
      send_sms
    } = req.body;

    if (!notification_type || !title || !message || !target_type) {
      return res.json({
        success: false,
        message: 'Type, title, message and target type are required'
      });
    }

    let recipientIds = [];
    let recipientType = null;

    // Determine recipients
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
    } else if (target_type === 'specific_providers') {
      recipientIds = target_ids || [];
      recipientType = 'provider';
    }

    if (recipientIds.length === 0) {
      return res.json({
        success: false,
        message: 'No recipients found'
      });
    }

    // Create notification records for all recipients
    const notifications = recipientIds.map(id => ({
      type: notification_type,
      title: title,
      message: message,
      userId: recipientType === 'user' ? id : null,
      providerId: recipientType === 'provider' ? id : null,
      isRead: false
    }));

    await db.insert(adminNotifications).values(notifications);

    // TODO: Batch send push notifications
    if (send_push) {
      console.log(`Mass push notification sent to ${recipientIds.length} recipients`);
    }

    // TODO: Batch send emails
    if (send_email) {
      console.log(`Mass email sent to ${recipientIds.length} recipients`);
    }

    // TODO: Batch send SMS
    if (send_sms) {
      console.log(`Mass SMS sent to ${recipientIds.length} recipients`);
    }

    res.json({
      success: true,
      message: `Notification sent to ${recipientIds.length} recipients`,
      recipients_count: recipientIds.length,
      sent_via: {
        push: send_push || false,
        email: send_email || false,
        sms: send_sms || false
      }
    });

  } catch (error) {
    console.error('Send mass notification error:', error);
    res.json({
      success: false,
      message: 'Server error while sending mass notification'
    });
  }
};

/**
 * GET ADMIN NOTIFICATIONS
 * 
 * Get admin dashboard notifications (recent activity alerts)
 */
exports.get_admin_notifications = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 50,
      type,
      is_read,
      date_from
    } = req.body;

    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const offset = (pageNum - 1) * limitNum;

    // Build query
    let query = db
      .select({
        notification: adminNotifications,
        user: {
          id: users.id,
          firstName: users.firstName,
          lastName: users.lastName
        },
        provider: {
          id: providers.id,
          firstName: providers.firstName,
          lastName: providers.lastName
        },
        trip: {
          id: trips.id,
          uniqueId: trips.uniqueId
        }
      })
      .from(adminNotifications)
      .leftJoin(users, eq(adminNotifications.userId, users.id))
      .leftJoin(providers, eq(adminNotifications.providerId, providers.id))
      .leftJoin(trips, eq(adminNotifications.tripId, trips.id));

    // Build conditions
    const conditions = [];
    
    if (type) {
      if (Array.isArray(type)) {
        conditions.push(inArray(adminNotifications.type, type));
      } else {
        conditions.push(eq(adminNotifications.type, type));
      }
    }

    if (is_read !== undefined) {
      conditions.push(eq(adminNotifications.isRead, is_read ? true : false));
    }

    if (date_from) {
      conditions.push(gte(adminNotifications.createdAt, new Date(date_from)));
    }

    if (conditions.length > 0) {
      query = query.where(and(...conditions));
    }

    const notificationsList = await query
      .orderBy(desc(adminNotifications.createdAt))
      .limit(limitNum)
      .offset(offset);

    // Get total count
    let countQuery = db
      .select({ count: sql<number>`count(*)` })
      .from(adminNotifications);

    if (conditions.length > 0) {
      countQuery = countQuery.where(and(...conditions));
    }

    const totalCount = await countQuery;

    // Get unread count
    const unreadCount = await db
      .select({ count: sql<number>`count(*)` })
      .from(adminNotifications)
      .where(eq(adminNotifications.isRead, false));

    res.json({
      success: true,
      page: pageNum,
      limit: limitNum,
      total: totalCount[0]?.count || 0,
      unread_count: unreadCount[0]?.count || 0,
      notifications: notificationsList.map(item => ({
        id: item.notification.id,
        type: item.notification.type,
        title: item.notification.title,
        message: item.notification.message,
        is_read: item.notification.isRead,
        user: item.user ? {
          id: item.user.id,
          name: `${item.user.firstName} ${item.user.lastName}`
        } : null,
        provider: item.provider ? {
          id: item.provider.id,
          name: `${item.provider.firstName} ${item.provider.lastName}`
        } : null,
        trip_id: item.trip?.uniqueId || null,
        created_at: item.notification.createdAt,
        read_at: item.notification.readAt
      }))
    });

  } catch (error) {
    console.error('Get admin notifications error:', error);
    res.json({
      success: false,
      message: 'Server error while fetching notifications'
    });
  }
};

/**
 * MARK NOTIFICATION READ
 * 
 * Mark one or multiple notifications as read
 */
exports.mark_notification_read = async (req, res) => {
  try {
    const { notification_ids, mark_all } = req.body;

    if (!notification_ids && !mark_all) {
      return res.json({
        success: false,
        message: 'Notification IDs or mark_all flag required'
      });
    }

    let updated;

    if (mark_all) {
      // Mark all unread notifications as read
      updated = await db
        .update(adminNotifications)
        .set({
          isRead: true,
          readAt: new Date()
        })
        .where(eq(adminNotifications.isRead, false))
        .returning();
    } else {
      // Mark specific notifications as read
      if (!Array.isArray(notification_ids) || notification_ids.length === 0) {
        return res.json({
          success: false,
          message: 'Invalid notification IDs'
        });
      }

      updated = await db
        .update(adminNotifications)
        .set({
          isRead: true,
          readAt: new Date()
        })
        .where(inArray(adminNotifications.id, notification_ids))
        .returning();
    }

    res.json({
      success: true,
      message: `Marked ${updated.length} notifications as read`,
      marked_count: updated.length
    });

  } catch (error) {
    console.error('Mark notification read error:', error);
    res.json({
      success: false,
      message: 'Server error while marking notification'
    });
  }
};

/**
 * GET NOTIFICATION HISTORY
 * 
 * Get notification history with filters for reporting
 */
exports.get_notification_history = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 100,
      type,
      date_from,
      date_to,
      user_id,
      provider_id
    } = req.body;

    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const offset = (pageNum - 1) * limitNum;

    // Build conditions
    const conditions = [];
    
    if (type) conditions.push(eq(adminNotifications.type, type));
    if (date_from) conditions.push(gte(adminNotifications.createdAt, new Date(date_from)));
    if (date_to) conditions.push(lte(adminNotifications.createdAt, new Date(date_to)));
    if (user_id) conditions.push(eq(adminNotifications.userId, user_id));
    if (provider_id) conditions.push(eq(adminNotifications.providerId, provider_id));

    // Get notifications
    let query = db
      .select()
      .from(adminNotifications);

    if (conditions.length > 0) {
      query = query.where(and(...conditions));
    }

    const notificationsList = await query
      .orderBy(desc(adminNotifications.createdAt))
      .limit(limitNum)
      .offset(offset);

    // Get stats
    let statsQuery = db
      .select({
        total: sql<number>`count(*)`,
        read: sql<number>`count(CASE WHEN ${adminNotifications.isRead} = true THEN 1 END)`,
        unread: sql<number>`count(CASE WHEN ${adminNotifications.isRead} = false THEN 1 END)`
      })
      .from(adminNotifications);

    if (conditions.length > 0) {
      statsQuery = statsQuery.where(and(...conditions));
    }

    const stats = await statsQuery;

    res.json({
      success: true,
      page: pageNum,
      limit: limitNum,
      total: stats[0]?.total || 0,
      stats: {
        total: stats[0]?.total || 0,
        read: stats[0]?.read || 0,
        unread: stats[0]?.unread || 0
      },
      notifications: notificationsList.map(n => ({
        id: n.id,
        type: n.type,
        title: n.title,
        message: n.message,
        is_read: n.isRead,
        created_at: n.createdAt,
        read_at: n.readAt
      }))
    });

  } catch (error) {
    console.error('Get notification history error:', error);
    res.json({
      success: false,
      message: 'Server error while fetching history'
    });
  }
};

/**
 * DELETE OLD NOTIFICATIONS
 * 
 * Clean up notifications older than specified days
 */
exports.delete_old_notifications = async (req, res) => {
  try {
    const { days_old = 30, delete_read_only = true } = req.body;

    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - parseInt(days_old));

    // Build delete conditions
    const conditions = [
      lte(adminNotifications.createdAt, cutoffDate)
    ];

    if (delete_read_only) {
      conditions.push(eq(adminNotifications.isRead, true));
    }

    // Delete old notifications
    const deleted = await db
      .delete(adminNotifications)
      .where(and(...conditions))
      .returning();

    res.json({
      success: true,
      message: `Deleted ${deleted.length} old notifications`,
      deleted_count: deleted.length,
      cutoff_date: cutoffDate
    });

  } catch (error) {
    console.error('Delete old notifications error:', error);
    res.json({
      success: false,
      message: 'Server error while deleting notifications'
    });
  }
};
