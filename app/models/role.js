/**
 * Role Model - Advanced Role-Based Access Control (RBAC)
 */

const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const permissionSchema = new Schema({
    resource: {
        type: String,
        required: true,
        enum: [
            'dashboard', 'users', 'providers', 'trips', 'payments', 
            'settings', 'reports', 'notifications', 'promo_codes', 
            'reviews', 'support_tickets', 'tasks', 'analytics',
            'countries', 'cities', 'vehicles', 'documents'
        ]
    },
    actions: [{
        type: String,
        enum: ['create', 'read', 'update', 'delete', 'export', 'approve']
    }]
});

const roleSchema = new Schema({
    name: {
        type: String,
        required: true,
        unique: true,
        trim: true
    },
    display_name: {
        type: String,
        required: true
    },
    description: {
        type: String,
        default: ''
    },
    level: {
        type: Number,
        required: true,
        default: 1,
        min: 1,
        max: 100
    },
    permissions: [permissionSchema],
    is_system_role: {
        type: Boolean,
        default: false
    },
    is_active: {
        type: Boolean,
        default: true
    },
    created_by: {
        type: Schema.Types.ObjectId,
        ref: 'Admin'
    },
    updated_by: {
        type: Schema.Types.ObjectId,
        ref: 'Admin'
    }
}, {
    timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' }
});

// Indexes
roleSchema.index({ name: 1 });
roleSchema.index({ level: 1 });
roleSchema.index({ is_active: 1 });

// Methods
roleSchema.methods.hasPermission = function(resource, action) {
    const permission = this.permissions.find(p => p.resource === resource);
    return permission && permission.actions.includes(action);
};

roleSchema.methods.canAccessResource = function(resource) {
    return this.permissions.some(p => p.resource === resource);
};

// Statics
roleSchema.statics.getSystemRoles = function() {
    return this.find({ is_system_role: true, is_active: true });
};

roleSchema.statics.getRoleByName = function(name) {
    return this.findOne({ name: name, is_active: true });
};

module.exports = mongoose.model('Role', roleSchema);
