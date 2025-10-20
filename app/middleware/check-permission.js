/**
 * Middleware para verificar permisos de administrador
 * 
 * Uso:
 *   const checkPermission = require('./middleware/check-permission');
 *   app.route('/admin/users').get(checkPermission('users'), controller.getUsers);
 */

// Verificar si el usuario tiene un permiso específico
function checkPermission(requiredPermission) {
    return function(req, res, next) {
        // Verificar si hay sesión
        if (!req.session || !req.session.userid) {
            return res.status(401).json({
                success: false,
                message: 'Authentication required'
            });
        }
        
        // Super admins tienen todos los permisos
        if (req.session.role === 'super_admin') {
            return next();
        }
        
        // Verificar permiso específico
        if (!req.session.permissions || !req.session.permissions[requiredPermission]) {
            console.log(`❌ Permission denied: ${req.session.email} tried to access ${requiredPermission}`);
            
            return res.status(403).json({
                success: false,
                message: `Permission denied: ${requiredPermission} access required`,
                required_permission: requiredPermission
            });
        }
        
        // Permiso concedido
        next();
    };
}

// Verificar si el usuario tiene uno de varios permisos
function checkAnyPermission(...permissions) {
    return function(req, res, next) {
        // Verificar si hay sesión
        if (!req.session || !req.session.userid) {
            return res.status(401).json({
                success: false,
                message: 'Authentication required'
            });
        }
        
        // Super admins tienen todos los permisos
        if (req.session.role === 'super_admin') {
            return next();
        }
        
        // Verificar si tiene al menos uno de los permisos
        const hasPermission = permissions.some(permission => 
            req.session.permissions && req.session.permissions[permission]
        );
        
        if (!hasPermission) {
            console.log(`❌ Permission denied: ${req.session.email} needs one of: ${permissions.join(', ')}`);
            
            return res.status(403).json({
                success: false,
                message: `Permission denied: One of these permissions required: ${permissions.join(', ')}`,
                required_permissions: permissions
            });
        }
        
        // Permiso concedido
        next();
    };
}

// Verificar si el usuario tiene un rol específico
function checkRole(...allowedRoles) {
    return function(req, res, next) {
        // Verificar si hay sesión
        if (!req.session || !req.session.userid) {
            return res.status(401).json({
                success: false,
                message: 'Authentication required'
            });
        }
        
        // Verificar rol
        if (!allowedRoles.includes(req.session.role)) {
            console.log(`❌ Role denied: ${req.session.email} (${req.session.role}) needs: ${allowedRoles.join(' or ')}`);
            
            return res.status(403).json({
                success: false,
                message: `Access denied: ${allowedRoles.join(' or ')} role required`,
                required_roles: allowedRoles
            });
        }
        
        // Rol válido
        next();
    };
}

// Middleware para logging de acciones sensibles
function logSensitiveAction(action) {
    return function(req, res, next) {
        console.log(`🔐 Sensitive action: ${action}`);
        console.log(`   User: ${req.session.email}`);
        console.log(`   Role: ${req.session.role}`);
        console.log(`   IP: ${req.ip}`);
        console.log(`   Time: ${new Date().toISOString()}`);
        
        next();
    };
}

module.exports = {
    checkPermission,
    checkAnyPermission,
    checkRole,
    logSensitiveAction
};
