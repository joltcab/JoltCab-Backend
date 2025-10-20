module.exports = function(app) {
    const adminNotifications = require('../controllers/admin_notifications');
    const notificationSettings = require('../admin_controllers/notification_settings');
    
    // Obtener notificaciones no leídas
    app.route('/admin/notifications/unread').get(async function(req, res) {
        if (typeof req.session.userid == 'undefined') {
            return res.status(401).json({ success: false, message: 'Not authenticated' });
        }
        
        try {
            const notifications = await adminNotifications.getUnreadNotifications();
            const unread_count = await adminNotifications.getUnreadCount();
            
            res.json({
                success: true,
                notifications: notifications,
                unread_count: unread_count
            });
        } catch (error) {
            res.status(500).json({
                success: false,
                message: 'Error fetching notifications'
            });
        }
    });
    
    // Obtener todas las notificaciones (con paginación)
    app.route('/admin/notifications').get(async function(req, res) {
        if (typeof req.session.userid == 'undefined') {
            return res.status(401).json({ success: false, message: 'Not authenticated' });
        }
        
        try {
            const page = parseInt(req.query.page) || 1;
            const limit = parseInt(req.query.limit) || 20;
            
            const result = await adminNotifications.getAllNotifications(page, limit);
            
            res.json({
                success: true,
                ...result
            });
        } catch (error) {
            res.status(500).json({
                success: false,
                message: 'Error fetching notifications'
            });
        }
    });
    
    // Obtener contador de no leídas
    app.route('/admin/notifications/count').get(async function(req, res) {
        if (typeof req.session.userid == 'undefined') {
            return res.status(401).json({ success: false, message: 'Not authenticated' });
        }
        
        try {
            const count = await adminNotifications.getUnreadCount();
            
            res.json({
                success: true,
                unread_count: count
            });
        } catch (error) {
            res.status(500).json({
                success: false,
                message: 'Error fetching count'
            });
        }
    });
    
    // Marcar notificación como leída
    app.route('/admin/notifications/:id/read').post(async function(req, res) {
        if (typeof req.session.userid == 'undefined') {
            return res.status(401).json({ success: false, message: 'Not authenticated' });
        }
        
        try {
            await adminNotifications.markAsRead(req.params.id);
            const unread_count = await adminNotifications.getUnreadCount();
            
            res.json({
                success: true,
                unread_count: unread_count
            });
        } catch (error) {
            res.status(500).json({
                success: false,
                message: 'Error marking notification as read'
            });
        }
    });
    
    // Marcar todas como leídas
    app.route('/admin/notifications/read-all').post(async function(req, res) {
        if (typeof req.session.userid == 'undefined') {
            return res.status(401).json({ success: false, message: 'Not authenticated' });
        }
        
        try {
            await adminNotifications.markAllAsRead();
            
            res.json({
                success: true,
                unread_count: 0
            });
        } catch (error) {
            res.status(500).json({
                success: false,
                message: 'Error marking all notifications as read'
            });
        }
    });
    
    // Eliminar notificación
    app.route('/admin/notifications/:id').delete(async function(req, res) {
        if (typeof req.session.userid == 'undefined') {
            return res.status(401).json({ success: false, message: 'Not authenticated' });
        }
        
        try {
            await adminNotifications.deleteNotification(req.params.id);
            
            res.json({
                success: true,
                message: 'Notification deleted'
            });
        } catch (error) {
            res.status(500).json({
                success: false,
                message: 'Error deleting notification'
            });
        }
    });
    
    // Página de notificaciones (vista HTML)
    app.route('/notifications').get(function(req, res) {
        if (typeof req.session.userid == 'undefined') {
            return res.redirect('/admin');
        }
        
        res.render('admin_notifications');
    });
    
    // Configuración de notificaciones
    app.route('/admin/notifications/settings').get(notificationSettings.getSettings);
    app.route('/admin/notifications/settings').post(notificationSettings.updateSettings);
    app.route('/notification-settings').get(notificationSettings.settingsPage);
};
