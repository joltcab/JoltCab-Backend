var mongoose = require('mongoose');
var Schema = mongoose.Schema;

var AdminNotificationSchema = new Schema({
    type: {
        type: String,
        enum: [
            'new_user', 
            'new_provider', 
            'new_trip', 
            'provider_approved', 
            'provider_rejected',
            'trip_cancelled',
            'payment_received',
            'document_uploaded',
            'problem_reported',
            'trip_completed',
            'provider_offline',
            'low_wallet_balance'
        ],
        required: true
    },
    title: {
        type: String,
        required: true
    },
    message: {
        type: String,
        required: true
    },
    user_id: {
        type: Schema.Types.ObjectId,
        ref: 'user'
    },
    provider_id: {
        type: Schema.Types.ObjectId,
        ref: 'provider'
    },
    trip_id: {
        type: Schema.Types.ObjectId,
        ref: 'trip'
    },
    is_read: {
        type: Boolean,
        default: false
    },
    created_at: {
        type: Date,
        default: Date.now
    },
    read_at: {
        type: Date
    }
});

// Índices para mejorar performance
AdminNotificationSchema.index({ created_at: -1 });
AdminNotificationSchema.index({ is_read: 1 });
AdminNotificationSchema.index({ type: 1 });

module.exports = mongoose.model('admin_notification', AdminNotificationSchema);
