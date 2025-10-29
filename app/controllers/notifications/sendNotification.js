/**
 * Send Notification Controller
 * Portado de Base44: sendNotification.js
 * 
 * Envía notificaciones multi-canal:
 * - Push (Firebase FCM)
 * - Email (Nodemailer)
 * - SMS (Twilio)
 */

const mongoose = require('mongoose');
const nodemailer = require('nodemailer');
const twilio = require('twilio');
const admin = require('firebase-admin');

// Configurar Twilio
let twilioClient = null;
if (process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN) {
  twilioClient = twilio(
    process.env.TWILIO_ACCOUNT_SID,
    process.env.TWILIO_AUTH_TOKEN
  );
}

// Configurar Nodemailer
const emailTransporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || 'smtp.gmail.com',
  port: process.env.SMTP_PORT || 587,
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASSWORD
  }
});

/**
 * Enviar notificación
 * POST /api/notifications/send
 */
exports.sendNotification = async (req, res) => {
  try {
    const {
      user_email,
      user_id,
      type,
      title,
      message,
      action_url,
      data,
      channels = ['push', 'email']
    } = req.body;

    console.log('📬 [SendNotification] Sending notification:', {
      user_email,
      type,
      title,
      channels
    });

    // Validación
    if (!user_email && !user_id) {
      return res.status(400).json({
        success: false,
        error: 'User email or ID required'
      });
    }

    if (!title || !message) {
      return res.status(400).json({
        success: false,
        error: 'Title and message required'
      });
    }

    // Obtener usuario
    const User = mongoose.model('user');
    let user;
    
    if (user_id) {
      user = await User.findById(user_id);
    } else {
      user = await User.findOne({ email: user_email });
    }

    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'User not found'
      });
    }

    // Crear notificación en base de datos
    const Notification = mongoose.model('notification');
    const notification = await Notification.create({
      user: user._id,
      type,
      title,
      message,
      action_url,
      data,
      read: false
    });

    console.log('✅ [SendNotification] Notification created in DB:', notification._id);

    // Verificar configuración de notificaciones del usuario
    // TODO: Implementar tabla de settings
    const isEnabled = (channel) => {
      // Por ahora, todas habilitadas por defecto
      return true;
    };

    const results = [];

    // 1. Enviar Push Notification (Firebase FCM)
    if (channels.includes('push') && isEnabled('push')) {
      try {
        if (user.fcm_token) {
          const fcmMessage = {
            notification: {
              title,
              body: message
            },
            data: {
              type,
              action_url: action_url || '',
              notification_id: notification._id.toString(),
              ...data
            },
            token: user.fcm_token
          };

          await admin.messaging().send(fcmMessage);
          results.push({ channel: 'push', status: 'sent' });
          console.log('✅ [SendNotification] Push notification sent');
        } else {
          results.push({ channel: 'push', status: 'skipped', reason: 'No FCM token' });
          console.log('⚠️ [SendNotification] No FCM token for user');
        }
      } catch (error) {
        results.push({ channel: 'push', status: 'failed', error: error.message });
        console.error('❌ [SendNotification] Push notification failed:', error);
      }
    }

    // 2. Enviar Email
    if (channels.includes('email') && isEnabled('email')) {
      try {
        const emailHtml = `
          <!DOCTYPE html>
          <html>
          <head>
            <style>
              body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
              .container { max-width: 600px; margin: 0 auto; padding: 20px; }
              .header { background: #4F46E5; color: white; padding: 20px; text-align: center; }
              .content { padding: 20px; background: #f9f9f9; }
              .button { display: inline-block; padding: 12px 24px; background: #4F46E5; color: white; text-decoration: none; border-radius: 5px; margin-top: 20px; }
              .footer { text-align: center; padding: 20px; color: #666; font-size: 12px; }
            </style>
          </head>
          <body>
            <div class="container">
              <div class="header">
                <h1>🚕 JoltCab</h1>
              </div>
              <div class="content">
                <h2>${title}</h2>
                <p>${message}</p>
                ${action_url ? `<a href="${action_url}" class="button">View Details</a>` : ''}
              </div>
              <div class="footer">
                <p>JoltCab - Your Ride, Your Way</p>
                <p>This is an automated message, please do not reply.</p>
              </div>
            </div>
          </body>
          </html>
        `;

        await emailTransporter.sendMail({
          from: process.env.EMAIL_FROM || 'noreply@joltcab.com',
          to: user.email,
          subject: title,
          html: emailHtml
        });

        results.push({ channel: 'email', status: 'sent' });
        console.log('✅ [SendNotification] Email sent');
      } catch (error) {
        results.push({ channel: 'email', status: 'failed', error: error.message });
        console.error('❌ [SendNotification] Email failed:', error);
      }
    }

    // 3. Enviar SMS (Twilio)
    if (channels.includes('sms') && isEnabled('sms')) {
      try {
        if (!twilioClient) {
          results.push({ channel: 'sms', status: 'skipped', reason: 'Twilio not configured' });
        } else if (user.phone) {
          const smsMessage = await twilioClient.messages.create({
            body: `${title}\n\n${message}`,
            from: process.env.TWILIO_PHONE_NUMBER,
            to: user.phone
          });

          results.push({ channel: 'sms', status: 'sent', sid: smsMessage.sid });
          console.log('✅ [SendNotification] SMS sent');
        } else {
          results.push({ channel: 'sms', status: 'skipped', reason: 'No phone number' });
          console.log('⚠️ [SendNotification] No phone number for user');
        }
      } catch (error) {
        results.push({ channel: 'sms', status: 'failed', error: error.message });
        console.error('❌ [SendNotification] SMS failed:', error);
      }
    }

    console.log('🎉 [SendNotification] Notification process completed');

    return res.json({
      success: true,
      notification_id: notification._id,
      channels: results
    });

  } catch (error) {
    console.error('❌ Send notification error:', error);
    return res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

/**
 * Enviar notificación masiva
 * POST /api/notifications/send-mass
 */
exports.sendMassNotification = async (req, res) => {
  try {
    // Solo admins pueden enviar notificaciones masivas
    if (!req.user || req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        error: 'Admin access required'
      });
    }

    const {
      user_type, // 'all', 'user', 'provider', 'admin'
      title,
      message,
      action_url,
      data,
      channels = ['push']
    } = req.body;

    console.log('📢 [SendMassNotification] Sending mass notification to:', user_type);

    // Construir query
    const User = mongoose.model('user');
    let query = {};

    if (user_type && user_type !== 'all') {
      query.type = user_type;
    }

    const users = await User.find(query).select('_id email fcm_token phone');

    console.log('👥 [SendMassNotification] Found', users.length, 'users');

    // Enviar a cada usuario
    const results = [];
    for (const user of users) {
      try {
        // Crear notificación en DB
        const Notification = mongoose.model('notification');
        await Notification.create({
          user: user._id,
          type: 'announcement',
          title,
          message,
          action_url,
          data,
          read: false
        });

        // Enviar push si está habilitado
        if (channels.includes('push') && user.fcm_token) {
          try {
            await admin.messaging().send({
              notification: { title, body: message },
              data: { type: 'announcement', action_url: action_url || '', ...data },
              token: user.fcm_token
            });
            results.push({ user_id: user._id, status: 'sent' });
          } catch (pushError) {
            results.push({ user_id: user._id, status: 'failed', error: pushError.message });
          }
        } else {
          results.push({ user_id: user._id, status: 'created' });
        }
      } catch (error) {
        results.push({ user_id: user._id, status: 'error', error: error.message });
      }
    }

    const successCount = results.filter(r => r.status === 'sent' || r.status === 'created').length;

    console.log('✅ [SendMassNotification] Completed:', successCount, '/', users.length);

    return res.json({
      success: true,
      total_users: users.length,
      successful: successCount,
      failed: users.length - successCount,
      results: results.slice(0, 10) // Solo primeros 10 para no saturar respuesta
    });

  } catch (error) {
    console.error('❌ Send mass notification error:', error);
    return res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

/**
 * Obtener notificaciones del usuario
 * GET /api/notifications
 */
exports.getNotifications = async (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: 'Unauthorized'
      });
    }

    const { limit = 20, skip = 0, unread_only = false } = req.query;

    const Notification = mongoose.model('notification');
    let query = { user: req.user.id };

    if (unread_only === 'true') {
      query.read = false;
    }

    const notifications = await Notification.find(query)
      .sort({ created_at: -1 })
      .limit(parseInt(limit))
      .skip(parseInt(skip));

    const unreadCount = await Notification.countDocuments({
      user: req.user.id,
      read: false
    });

    return res.json({
      success: true,
      notifications,
      unread_count: unreadCount
    });

  } catch (error) {
    console.error('❌ Get notifications error:', error);
    return res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

/**
 * Marcar notificación como leída
 * PUT /api/notifications/:id/read
 */
exports.markAsRead = async (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: 'Unauthorized'
      });
    }

    const Notification = mongoose.model('notification');
    const notification = await Notification.findOneAndUpdate(
      { _id: req.params.id, user: req.user.id },
      { read: true },
      { new: true }
    );

    if (!notification) {
      return res.status(404).json({
        success: false,
        error: 'Notification not found'
      });
    }

    return res.json({
      success: true,
      notification
    });

  } catch (error) {
    console.error('❌ Mark as read error:', error);
    return res.status(500).json({
      success: false,
      error: error.message
    });
  }
};
