/**
 * Authentication & Authorization Middleware
 */

const jwt = require('jsonwebtoken');
const Admin = require('../models/admin');
const envConfig = require('../../config/env-loader');

/**
 * Verify JWT token and attach admin to request
 */
exports.verifyToken = async (req, res, next) => {
    try {
        // Get token from header, query, or cookie
        const token = req.headers.authorization?.replace('Bearer ', '') ||
                     req.query.token ||
                     req.cookies?.auth_token;
        
        if (!token) {
            return res.status(401).json({
                success: false,
                message: 'No authentication token provided'
            });
        }
        
        // Verify token
        const decoded = jwt.verify(token, envConfig.security.jwtSecret);
        
        // Find admin
        const admin = await Admin.findById(decoded.id).populate('role');
        
        if (!admin || !admin.is_active || admin.deleted_at) {
            return res.status(401).json({
                success: false,
                message: 'Invalid or expired token'
            });
        }
        
        // Check if account is locked
        if (admin.is_locked) {
            return res.status(403).json({
                success: false,
                message: 'Account is temporarily locked due to failed login attempts'
            });
        }
        
        // Attach admin to request
        req.admin = admin;
        req.token = token;
        
        next();
    } catch (error) {
        return res.status(401).json({
            success: false,
            message: 'Invalid or expired token',
            error: error.message
        });
    }
};

/**
 * Check if admin has required permission
 */
exports.requirePermission = (resource, action) => {
    return async (req, res, next) => {
        try {
            if (!req.admin) {
                return res.status(401).json({
                    success: false,
                    message: 'Authentication required'
                });
            }
            
            const hasPermission = await req.admin.hasPermission(resource, action);
            
            if (!hasPermission) {
                return res.status(403).json({
                    success: false,
                    message: `You don't have permission to ${action} ${resource}`
                });
            }
            
            next();
        } catch (error) {
            return res.status(500).json({
                success: false,
                message: 'Error checking permissions',
                error: error.message
            });
        }
    };
};

/**
 * Require super admin access
 */
exports.requireSuperAdmin = async (req, res, next) => {
    try {
        if (!req.admin) {
            return res.status(401).json({
                success: false,
                message: 'Authentication required'
            });
        }
        
        if (req.admin.type !== 1) {
            return res.status(403).json({
                success: false,
                message: 'Super admin access required'
            });
        }
        
        next();
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: 'Authorization error',
            error: error.message
        });
    }
};

/**
 * Require specific role
 */
exports.requireRole = (roleName) => {
    return async (req, res, next) => {
        try {
            if (!req.admin) {
                return res.status(401).json({
                    success: false,
                    message: 'Authentication required'
                });
            }
            
            await req.admin.populate('role');
            
            if (!req.admin.role || req.admin.role.name !== roleName) {
                return res.status(403).json({
                    success: false,
                    message: `Role '${roleName}' required`
                });
            }
            
            next();
        } catch (error) {
            return res.status(500).json({
                success: false,
                message: 'Authorization error',
                error: error.message
            });
        }
    };
};

/**
 * Rate limiting middleware
 */
exports.rateLimit = (maxRequests = 100, windowMs = 15 * 60 * 1000) => {
    const requests = new Map();
    
    return (req, res, next) => {
        const identifier = req.admin?.id || req.ip;
        const now = Date.now();
        
        if (!requests.has(identifier)) {
            requests.set(identifier, []);
        }
        
        const userRequests = requests.get(identifier).filter(time => now - time < windowMs);
        
        if (userRequests.length >= maxRequests) {
            return res.status(429).json({
                success: false,
                message: 'Too many requests, please try again later'
            });
        }
        
        userRequests.push(now);
        requests.set(identifier, userRequests);
        
        next();
    };
};

/**
 * Two-Factor Authentication verification
 */
exports.verify2FA = async (req, res, next) => {
    try {
        if (!req.admin) {
            return res.status(401).json({
                success: false,
                message: 'Authentication required'
            });
        }
        
        // Skip if 2FA is not enabled
        if (!req.admin.two_factor_enabled) {
            return next();
        }
        
        const twoFactorCode = req.headers['x-2fa-code'] || req.body.two_factor_code;
        
        if (!twoFactorCode) {
            return res.status(401).json({
                success: false,
                message: '2FA code required',
                requires_2fa: true
            });
        }
        
        // Verify 2FA code
        const speakeasy = require('speakeasy');
        const verified = speakeasy.totp.verify({
            secret: req.admin.two_factor_secret,
            encoding: 'base32',
            token: twoFactorCode,
            window: 2
        });
        
        if (!verified) {
            return res.status(401).json({
                success: false,
                message: 'Invalid 2FA code'
            });
        }
        
        next();
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: '2FA verification error',
            error: error.message
        });
    }
};

/**
 * Log admin activity
 */
exports.logActivity = (action) => {
    return async (req, res, next) => {
        try {
            if (req.admin) {
                const ActivityLog = require('../models/activity_log');
                await ActivityLog.create({
                    admin: req.admin._id,
                    action: action,
                    resource: req.baseUrl + req.path,
                    method: req.method,
                    ip: req.ip,
                    user_agent: req.headers['user-agent'],
                    request_data: {
                        body: req.body,
                        params: req.params,
                        query: req.query
                    }
                });
            }
            next();
        } catch (error) {
            // Don't block request if logging fails
            console.error('Activity logging error:', error);
            next();
        }
    };
};
