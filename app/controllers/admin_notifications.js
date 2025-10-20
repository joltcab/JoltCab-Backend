var AdminNotification = require('mongoose').model('admin_notification');

/**
 * Crear una nueva notificación para el admin
 */
exports.createNotification = async function(data) {
    try {
        const notification = new AdminNotification({
            type: data.type,
            title: data.title,
            message: data.message,
            user_id: data.user_id || null,
            provider_id: data.provider_id || null,
            trip_id: data.trip_id || null
        });
        
        await notification.save();
        
        // Emitir evento de Socket.IO si está disponible
        if (global.io) {
            global.io.emit('admin_notification', {
                notification: notification,
                unread_count: await exports.getUnreadCount()
            });
        }
        
        return notification;
    } catch (error) {
        console.error('Error creating admin notification:', error);
        return null;
    }
};

/**
 * Obtener notificaciones no leídas
 */
exports.getUnreadNotifications = async function() {
    try {
        return await AdminNotification.find({ is_read: false })
            .sort({ created_at: -1 })
            .limit(50)
            .populate('user_id', 'first_name last_name email')
            .populate('provider_id', 'first_name last_name email')
            .exec();
    } catch (error) {
        console.error('Error getting unread notifications:', error);
        return [];
    }
};

/**
 * Obtener todas las notificaciones (con paginación)
 */
exports.getAllNotifications = async function(page = 1, limit = 20) {
    try {
        const skip = (page - 1) * limit;
        
        const notifications = await AdminNotification.find({})
            .sort({ created_at: -1 })
            .skip(skip)
            .limit(limit)
            .populate('user_id', 'first_name last_name email')
            .populate('provider_id', 'first_name last_name email')
            .exec();
        
        const total = await AdminNotification.countDocuments({});
        
        return {
            notifications: notifications,
            total: total,
            page: page,
            pages: Math.ceil(total / limit)
        };
    } catch (error) {
        console.error('Error getting all notifications:', error);
        return { notifications: [], total: 0, page: 1, pages: 0 };
    }
};

/**
 * Marcar notificación como leída
 */
exports.markAsRead = async function(notificationId) {
    try {
        await AdminNotification.findByIdAndUpdate(notificationId, {
            is_read: true,
            read_at: new Date()
        });
        return true;
    } catch (error) {
        console.error('Error marking notification as read:', error);
        return false;
    }
};

/**
 * Marcar todas como leídas
 */
exports.markAllAsRead = async function() {
    try {
        await AdminNotification.updateMany(
            { is_read: false },
            { is_read: true, read_at: new Date() }
        );
        return true;
    } catch (error) {
        console.error('Error marking all notifications as read:', error);
        return false;
    }
};

/**
 * Obtener contador de no leídas
 */
exports.getUnreadCount = async function() {
    try {
        return await AdminNotification.countDocuments({ is_read: false });
    } catch (error) {
        console.error('Error getting unread count:', error);
        return 0;
    }
};

/**
 * Eliminar notificación
 */
exports.deleteNotification = async function(notificationId) {
    try {
        await AdminNotification.findByIdAndDelete(notificationId);
        return true;
    } catch (error) {
        console.error('Error deleting notification:', error);
        return false;
    }
};

/**
 * Limpiar notificaciones antiguas (más de 30 días)
 */
exports.cleanOldNotifications = async function() {
    try {
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
        
        const result = await AdminNotification.deleteMany({
            created_at: { $lt: thirtyDaysAgo },
            is_read: true
        });
        
        console.log(`Cleaned ${result.deletedCount} old notifications`);
        return result.deletedCount;
    } catch (error) {
        console.error('Error cleaning old notifications:', error);
        return 0;
    }
};
