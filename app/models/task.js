/**
 * Task Model - Internal Task Management System
 */

const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const taskSchema = new Schema({
    title: {
        type: String,
        required: true,
        trim: true
    },
    description: {
        type: String,
        default: ''
    },
    task_type: {
        type: String,
        enum: ['bug_fix', 'feature', 'improvement', 'documentation', 'review', 'other'],
        default: 'other'
    },
    priority: {
        type: String,
        enum: ['low', 'medium', 'high', 'urgent'],
        default: 'medium'
    },
    status: {
        type: String,
        enum: ['backlog', 'todo', 'in_progress', 'review', 'completed', 'cancelled'],
        default: 'todo'
    },
    assigned_to: {
        type: Schema.Types.ObjectId,
        ref: 'Admin'
    },
    created_by: {
        type: Schema.Types.ObjectId,
        ref: 'Admin',
        required: true
    },
    department: {
        type: String,
        enum: ['development', 'support', 'operations', 'marketing', 'finance', 'general'],
        default: 'general'
    },
    due_date: {
        type: Date
    },
    estimated_hours: {
        type: Number,
        min: 0
    },
    actual_hours: {
        type: Number,
        min: 0
    },
    tags: [{
        type: String,
        trim: true
    }],
    related_tickets: [{
        type: Schema.Types.ObjectId,
        ref: 'SupportTicket'
    }],
    related_trips: [{
        type: Schema.Types.ObjectId,
        ref: 'Trip'
    }],
    attachments: [{
        filename: String,
        url: String,
        uploaded_at: { type: Date, default: Date.now }
    }],
    comments: [{
        user: {
            type: Schema.Types.ObjectId,
            ref: 'Admin'
        },
        comment: String,
        created_at: { type: Date, default: Date.now }
    }],
    completed_at: {
        type: Date
    },
    cancelled_at: {
        type: Date
    },
    cancellation_reason: {
        type: String
    }
}, {
    timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' }
});

// Indexes
taskSchema.index({ status: 1, priority: -1 });
taskSchema.index({ assigned_to: 1, status: 1 });
taskSchema.index({ created_by: 1 });
taskSchema.index({ due_date: 1 });
taskSchema.index({ department: 1 });
taskSchema.index({ task_type: 1 });

// Virtual for overdue status
taskSchema.virtual('is_overdue').get(function() {
    if (!this.due_date || this.status === 'completed' || this.status === 'cancelled') {
        return false;
    }
    return new Date() > this.due_date;
});

// Methods
taskSchema.methods.assignTo = function(adminId) {
    this.assigned_to = adminId;
    return this.save();
};

taskSchema.methods.updateStatus = function(newStatus) {
    const previousStatus = this.status;
    this.status = newStatus;
    
    if (newStatus === 'completed') {
        this.completed_at = new Date();
    } else if (newStatus === 'cancelled') {
        this.cancelled_at = new Date();
    }
    
    return this.save();
};

taskSchema.methods.addComment = function(userId, comment) {
    this.comments.push({
        user: userId,
        comment: comment
    });
    return this.save();
};

// Statics
taskSchema.statics.getOverdueTasks = function() {
    return this.find({
        status: { $nin: ['completed', 'cancelled'] },
        due_date: { $lt: new Date() }
    }).populate('assigned_to created_by');
};

taskSchema.statics.getTasksByAssignee = function(adminId) {
    return this.find({
        assigned_to: adminId,
        status: { $ne: 'completed' }
    }).sort({ priority: -1, due_date: 1 });
};

taskSchema.statics.getTaskStats = function() {
    return this.aggregate([
        {
            $group: {
                _id: '$status',
                count: { $sum: 1 }
            }
        }
    ]);
};

module.exports = mongoose.model('Task', taskSchema);
