/**
 * Support Ticket Model - Customer Support System
 */

const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const ticketSchema = new Schema({
    ticket_number: {
        type: String,
        unique: true,
        required: true
    },
    subject: {
        type: String,
        required: true,
        trim: true
    },
    description: {
        type: String,
        required: true
    },
    category: {
        type: String,
        enum: [
            'technical_issue', 'payment_issue', 'account_issue', 
            'driver_complaint', 'rider_complaint', 'feature_request', 
            'billing', 'safety_concern', 'other'
        ],
        default: 'other'
    },
    priority: {
        type: String,
        enum: ['low', 'medium', 'high', 'urgent'],
        default: 'medium'
    },
    status: {
        type: String,
        enum: ['open', 'in_progress', 'waiting_customer', 'waiting_internal', 'resolved', 'closed', 'cancelled'],
        default: 'open'
    },
    // Submitter info
    submitted_by_type: {
        type: String,
        enum: ['user', 'provider', 'admin', 'guest'],
        required: true
    },
    user: {
        type: Schema.Types.ObjectId,
        ref: 'User'
    },
    provider: {
        type: Schema.Types.ObjectId,
        ref: 'Provider'
    },
    guest_email: {
        type: String
    },
    guest_name: {
        type: String
    },
    // Assignment
    assigned_to: {
        type: Schema.Types.ObjectId,
        ref: 'Admin'
    },
    department: {
        type: String,
        enum: ['support', 'technical', 'billing', 'operations', 'safety', 'general'],
        default: 'general'
    },
    // Related entities
    related_trip: {
        type: Schema.Types.ObjectId,
        ref: 'Trip'
    },
    related_payment: {
        type: Schema.Types.ObjectId,
        ref: 'PaymentTransaction'
    },
    // Communication
    messages: [{
        sender_type: {
            type: String,
            enum: ['customer', 'admin', 'system'],
            required: true
        },
        sender: {
            type: Schema.Types.ObjectId,
            refPath: 'messages.sender_model'
        },
        sender_model: {
            type: String,
            enum: ['User', 'Provider', 'Admin']
        },
        message: {
            type: String,
            required: true
        },
        attachments: [{
            filename: String,
            url: String,
            file_type: String
        }],
        is_internal_note: {
            type: Boolean,
            default: false
        },
        created_at: {
            type: Date,
            default: Date.now
        }
    }],
    // Metadata
    tags: [{
        type: String,
        trim: true
    }],
    attachments: [{
        filename: String,
        url: String,
        file_type: String,
        uploaded_at: { type: Date, default: Date.now }
    }],
    // SLA tracking
    first_response_at: {
        type: Date
    },
    resolved_at: {
        type: Date
    },
    closed_at: {
        type: Date
    },
    response_time_minutes: {
        type: Number
    },
    resolution_time_hours: {
        type: Number
    },
    // Satisfaction
    customer_satisfaction_rating: {
        type: Number,
        min: 1,
        max: 5
    },
    customer_feedback: {
        type: String
    },
    // Internal tracking
    internal_notes: {
        type: String
    },
    escalated: {
        type: Boolean,
        default: false
    },
    escalated_at: {
        type: Date
    },
    escalated_to: {
        type: Schema.Types.ObjectId,
        ref: 'Admin'
    }
}, {
    timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' }
});

// Indexes
ticketSchema.index({ ticket_number: 1 });
ticketSchema.index({ status: 1, priority: -1 });
ticketSchema.index({ assigned_to: 1, status: 1 });
ticketSchema.index({ user: 1 });
ticketSchema.index({ provider: 1 });
ticketSchema.index({ category: 1 });
ticketSchema.index({ created_at: -1 });

// Virtual for response time SLA
ticketSchema.virtual('is_sla_breached').get(function() {
    if (this.status === 'closed' || this.status === 'resolved') {
        return false;
    }
    
    const hoursSinceCreation = (new Date() - this.created_at) / (1000 * 60 * 60);
    
    // SLA rules
    const slaHours = {
        urgent: 2,
        high: 8,
        medium: 24,
        low: 48
    };
    
    return hoursSinceCreation > (slaHours[this.priority] || 24);
});

// Pre-save middleware to generate ticket number
ticketSchema.pre('save', async function(next) {
    if (this.isNew && !this.ticket_number) {
        const count = await this.constructor.countDocuments();
        this.ticket_number = `TKT-${Date.now()}-${String(count + 1).padStart(5, '0')}`;
    }
    next();
});

// Methods
ticketSchema.methods.addMessage = function(senderType, sender, senderModel, message, isInternalNote = false, attachments = []) {
    this.messages.push({
        sender_type: senderType,
        sender: sender,
        sender_model: senderModel,
        message: message,
        is_internal_note: isInternalNote,
        attachments: attachments
    });
    
    if (!isInternalNote && senderType === 'admin' && !this.first_response_at) {
        this.first_response_at = new Date();
        this.response_time_minutes = (this.first_response_at - this.created_at) / (1000 * 60);
    }
    
    return this.save();
};

ticketSchema.methods.assignTo = function(adminId, department = null) {
    this.assigned_to = adminId;
    if (department) {
        this.department = department;
    }
    return this.save();
};

ticketSchema.methods.updateStatus = function(newStatus) {
    this.status = newStatus;
    
    if (newStatus === 'resolved') {
        this.resolved_at = new Date();
        this.resolution_time_hours = (this.resolved_at - this.created_at) / (1000 * 60 * 60);
    } else if (newStatus === 'closed') {
        this.closed_at = new Date();
    }
    
    return this.save();
};

ticketSchema.methods.escalate = function(escalatedTo) {
    this.escalated = true;
    this.escalated_at = new Date();
    this.escalated_to = escalatedTo;
    this.priority = 'urgent';
    return this.save();
};

ticketSchema.methods.setCustomerSatisfaction = function(rating, feedback = '') {
    this.customer_satisfaction_rating = rating;
    this.customer_feedback = feedback;
    return this.save();
};

// Statics
ticketSchema.statics.getOpenTickets = function() {
    return this.find({ 
        status: { $in: ['open', 'in_progress', 'waiting_customer', 'waiting_internal'] }
    }).sort({ priority: -1, created_at: 1 });
};

ticketSchema.statics.getTicketsByUser = function(userId, userType = 'user') {
    const query = { submitted_by_type: userType };
    if (userType === 'user') {
        query.user = userId;
    } else if (userType === 'provider') {
        query.provider = userId;
    }
    return this.find(query).sort({ created_at: -1 });
};

ticketSchema.statics.getSLABreachedTickets = function() {
    const now = new Date();
    return this.find({
        status: { $nin: ['closed', 'resolved'] },
        $or: [
            { priority: 'urgent', created_at: { $lt: new Date(now - 2 * 60 * 60 * 1000) } },
            { priority: 'high', created_at: { $lt: new Date(now - 8 * 60 * 60 * 1000) } },
            { priority: 'medium', created_at: { $lt: new Date(now - 24 * 60 * 60 * 1000) } },
            { priority: 'low', created_at: { $lt: new Date(now - 48 * 60 * 60 * 1000) } }
        ]
    });
};

ticketSchema.statics.getTicketStats = function(dateRange = null) {
    const match = dateRange ? { created_at: { $gte: dateRange.start, $lte: dateRange.end } } : {};
    
    return this.aggregate([
        { $match: match },
        {
            $group: {
                _id: {
                    status: '$status',
                    priority: '$priority'
                },
                count: { $sum: 1 },
                avg_resolution_time: { $avg: '$resolution_time_hours' }
            }
        }
    ]);
};

module.exports = mongoose.model('SupportTicket', ticketSchema);
