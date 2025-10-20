var AdminNotificationSettings = require('mongoose').model('admin_notification_settings');

/**
 * Obtener configuración de notificaciones del admin
 */
exports.getSettings = async function(req, res) {
    if (typeof req.session.userid == 'undefined') {
        return res.status(401).json({ success: false, message: 'Not authenticated' });
    }
    
    try {
        let settings = await AdminNotificationSettings.findOne({ admin_id: req.session.userid });
        
        // Si no existe, crear configuración por defecto
        if (!settings) {
            settings = new AdminNotificationSettings({
                admin_id: req.session.userid
            });
            await settings.save();
        }
        
        res.json({
            success: true,
            settings: settings
        });
    } catch (error) {
        console.error('Error getting notification settings:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching settings'
        });
    }
};

/**
 * Actualizar configuración de notificaciones
 */
exports.updateSettings = async function(req, res) {
    if (typeof req.session.userid == 'undefined') {
        return res.status(401).json({ success: false, message: 'Not authenticated' });
    }
    
    try {
        let settings = await AdminNotificationSettings.findOne({ admin_id: req.session.userid });
        
        if (!settings) {
            settings = new AdminNotificationSettings({
                admin_id: req.session.userid
            });
        }
        
        // Actualizar campos si están presentes
        if (req.body.enabled_notifications) {
            settings.enabled_notifications = {
                ...settings.enabled_notifications,
                ...req.body.enabled_notifications
            };
        }
        
        if (req.body.sound_enabled !== undefined) {
            settings.sound_enabled = req.body.sound_enabled;
        }
        
        if (req.body.desktop_notifications !== undefined) {
            settings.desktop_notifications = req.body.desktop_notifications;
        }
        
        if (req.body.email_notifications !== undefined) {
            settings.email_notifications = req.body.email_notifications;
        }
        
        if (req.body.notification_frequency) {
            settings.notification_frequency = req.body.notification_frequency;
        }
        
        if (req.body.quiet_hours) {
            settings.quiet_hours = {
                ...settings.quiet_hours,
                ...req.body.quiet_hours
            };
        }
        
        await settings.save();
        
        res.json({
            success: true,
            message: 'Settings updated successfully',
            settings: settings
        });
    } catch (error) {
        console.error('Error updating notification settings:', error);
        res.status(500).json({
            success: false,
            message: 'Error updating settings'
        });
    }
};

/**
 * Vista de configuración de notificaciones
 */
exports.settingsPage = function(req, res) {
    if (typeof req.session.userid == 'undefined') {
        return res.redirect('/admin');
    }
    
    res.render('admin_notification_settings');
};
