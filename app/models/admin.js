var mongoose = require('mongoose');
var Schema = mongoose.Schema;
var bcrypt = require('bcryptjs');

var adminschema = new Schema({
        // Basic Info
        username: {type: String, default: ""},
        email: {type: String, default: "", required: true, unique: true},
        password: {type: String, default: ""},
        
        // Profile
        first_name: {type: String, default: ""},
        last_name: {type: String, default: ""},
        phone: {type: String, default: ""},
        avatar: {type: String, default: ""},
        
        // Legacy fields (for backward compatibility)
        token:{type: String, default: ""},
        type: {type: Number, default: 0}, // 0 = admin, 1 = super admin (legacy)
        url_array: {type: Array, default: []},
        
        // New Role-Based Access Control
        role: {
            type: Schema.Types.ObjectId,
            ref: 'Role'
        },
        custom_permissions: [{
            resource: String,
            actions: [String]
        }],
        
        // Security
        is_active: {type: Boolean, default: true},
        is_email_verified: {type: Boolean, default: false},
        email_verification_token: {type: String},
        password_reset_token: {type: String},
        password_reset_expires: {type: Date},
        
        // Social Login
        login_by: {type: String, enum: ['manual', 'google', 'facebook', 'apple'], default: 'manual'},
        social_unique_id: {type: String, default: ""},
        
        // Two-Factor Authentication
        two_factor_enabled: {type: Boolean, default: false},
        two_factor_secret: {type: String},
        two_factor_backup_codes: [{
            code: String,
            used: {type: Boolean, default: false}
        }],
        
        // Session Management
        last_login: {type: Date},
        last_login_ip: {type: String},
        failed_login_attempts: {type: Number, default: 0},
        account_locked_until: {type: Date},
        active_sessions: [{
            token: String,
            device: String,
            ip: String,
            created_at: {type: Date, default: Date.now},
            last_activity: {type: Date, default: Date.now}
        }],
        
        // Activity Tracking
        created_by: {
            type: Schema.Types.ObjectId,
            ref: 'admin'
        },
        updated_by: {
            type: Schema.Types.ObjectId,
            ref: 'admin'
        },
        
        // Metadata
        department: {
            type: String,
            enum: ['support', 'operations', 'technical', 'finance', 'marketing', 'general'],
            default: 'general'
        },
        timezone: {type: String, default: 'America/New_York'},
        language: {type: String, default: 'en'},
        
        // Timestamps
        created_at: { type: Date, default: Date.now },
        updated_at: { type: Date, default: Date.now },
        deleted_at: { type: Date } // Soft delete
});

// Indexes
adminschema.index({email: 1}, {background: true, unique: true});
adminschema.index({role: 1});
adminschema.index({is_active: 1});
adminschema.index({department: 1});
adminschema.index({deleted_at: 1});

// Virtual for full name
adminschema.virtual('full_name').get(function() {
    if (this.first_name || this.last_name) {
        return `${this.first_name || ''} ${this.last_name || ''}`.trim();
    }
    return this.username || this.email;
});

// Virtual to check if account is locked
adminschema.virtual('is_locked').get(function() {
    return this.account_locked_until && this.account_locked_until > new Date();
});

// Methods
adminschema.methods.comparePassword = async function(candidatePassword) {
    return bcrypt.compare(candidatePassword, this.password);
};

adminschema.methods.hasPermission = async function(resource, action) {
    // Super admin (type 1) has all permissions
    if (this.type === 1) return true;
    
    // Check custom permissions first
    const customPerm = this.custom_permissions.find(p => p.resource === resource);
    if (customPerm && customPerm.actions.includes(action)) {
        return true;
    }
    
    // Check role permissions
    if (this.role) {
        await this.populate('role');
        return this.role.hasPermission(resource, action);
    }
    
    return false;
};

adminschema.methods.recordLogin = function(ip, device) {
    this.last_login = new Date();
    this.last_login_ip = ip;
    this.failed_login_attempts = 0;
    return this.save();
};

adminschema.methods.recordFailedLogin = async function() {
    this.failed_login_attempts += 1;
    
    // Lock account after 5 failed attempts
    if (this.failed_login_attempts >= 5) {
        this.account_locked_until = new Date(Date.now() + 30 * 60 * 1000); // 30 minutes
    }
    
    return this.save();
};

adminschema.methods.addSession = function(token, device, ip) {
    this.active_sessions.push({
        token: token,
        device: device,
        ip: ip
    });
    return this.save();
};

adminschema.methods.removeSession = function(token) {
    this.active_sessions = this.active_sessions.filter(s => s.token !== token);
    return this.save();
};

adminschema.methods.generatePasswordResetToken = function() {
    const crypto = require('crypto');
    this.password_reset_token = crypto.randomBytes(32).toString('hex');
    this.password_reset_expires = new Date(Date.now() + 3600000); // 1 hour
    return this.save();
};

// Statics
adminschema.statics.findByEmail = function(email) {
    return this.findOne({ email: email, deleted_at: null });
};

adminschema.statics.getActiveAdmins = function() {
    return this.find({ 
        is_active: true, 
        deleted_at: null 
    }).populate('role');
};

adminschema.statics.getAdminsByRole = function(roleId) {
    return this.find({ 
        role: roleId, 
        is_active: true,
        deleted_at: null 
    });
};

// Pre-save middleware
adminschema.pre('save', function(next) {
    this.updated_at = new Date();
    next();
});

module.exports = mongoose.model('admin',adminschema);



