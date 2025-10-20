var mongoose = require('mongoose');
var Schema = mongoose.Schema;

var AdminNotificationSettingsSchema = new Schema({
    admin_id: {
        type: Schema.Types.ObjectId,
        ref: 'admin',
        required: true,
        unique: true
    },
    enabled_notifications: {
        new_user: { type: Boolean, default: true },
        new_provider: { type: Boolean, default: true },
        new_trip: { type: Boolean, default: true },
        provider_approved: { type: Boolean, default: true },
        provider_rejected: { type: Boolean, default: true },
        trip_cancelled: { type: Boolean, default: true },
        payment_received: { type: Boolean, default: true },
        document_uploaded: { type: Boolean, default: true },
        problem_reported: { type: Boolean, default: true },
        trip_completed: { type: Boolean, default: false }, // Desactivado por defecto (muchas notificaciones)
        provider_offline: { type: Boolean, default: true },
        low_wallet_balance: { type: Boolean, default: false }
    },
    sound_enabled: {
        type: Boolean,
        default: true
    },
    desktop_notifications: {
        type: Boolean,
        default: true
    },
    email_notifications: {
        type: Boolean,
        default: false
    },
    notification_frequency: {
        type: String,
        enum: ['instant', 'every_5min', 'every_15min', 'every_hour', 'daily'],
        default: 'instant'
    },
    quiet_hours: {
        enabled: { type: Boolean, default: false },
        start_time: { type: String, default: '22:00' }, // 10 PM
        end_time: { type: String, default: '08:00' }    // 8 AM
    },
    created_at: {
        type: Date,
        default: Date.now
    },
    updated_at: {
        type: Date,
        default: Date.now
    }
});

// Actualizar updated_at antes de guardar
AdminNotificationSettingsSchema.pre('save', function(next) {
    this.updated_at = Date.now();
    next();
});

module.exports = mongoose.model('admin_notification_settings', AdminNotificationSettingsSchema);
