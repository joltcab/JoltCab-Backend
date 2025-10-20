/**
 * Activity Log Model - Track all admin actions
 */

const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const activityLogSchema = new Schema({
    admin: {
        type: Schema.Types.ObjectId,
        ref: 'admin',
        required: true
    },
    action: {
        type: String,
        required: true
    },
    resource: {
        type: String
    },
    resource_id: {
        type: Schema.Types.ObjectId
    },
    method: {
        type: String,
        enum: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH']
    },
    ip: {
        type: String
    },
    user_agent: {
        type: String
    },
    request_data: {
        type: Schema.Types.Mixed
    },
    response_status: {
        type: Number
    },
    error_message: {
        type: String
    },
    duration_ms: {
        type: Number
    },
    created_at: {
        type: Date,
        default: Date.now,
        expires: 7776000 // Auto-delete after 90 days
    }
});

// Indexes
activityLogSchema.index({ admin: 1, created_at: -1 });
activityLogSchema.index({ action: 1, created_at: -1 });
activityLogSchema.index({ resource: 1 });
activityLogSchema.index({ created_at: 1 });

module.exports = mongoose.model('ActivityLog', activityLogSchema);
