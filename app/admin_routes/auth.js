module.exports = function(app) {
    const firebaseAuth = require('../middleware/firebase-auth');
    
    // Endpoint para verificar token de Firebase
    app.route('/admin/auth/verify').post(async function(req, res) {
        try {
            const admin = require('../../config/firebase');
            const token = req.body.token;
            
            if (!token) {
                return res.status(400).json({
                    success: false,
                    message: 'Token is required'
                });
            }
            
            // Verificar el token
            const decodedToken = await admin.auth().verifyIdToken(token);
            const uid = decodedToken.uid;
            
            console.log('🔐 Firebase login attempt:');
            console.log('   Email:', decodedToken.email);
            console.log('   UID:', uid);
            
            // Verificar que es el admin - SIEMPRE buscar desde MongoDB para tener datos frescos
            const Settings = require('mongoose').model('settings');
            
            // Asegurar que Mongoose está conectado
            const mongoose = require('mongoose');
            if (mongoose.connection.readyState !== 1) {
                console.error('❌ MongoDB not connected. State:', mongoose.connection.readyState);
                return res.status(500).json({
                    success: false,
                    message: 'Database connection not ready. Please try again in a moment.'
                });
            }
            
            const settings = await Settings.findOne({}).exec();
            
            if (!settings) {
                console.error('❌ Settings document not found in MongoDB');
                console.error('   Database:', mongoose.connection.db.databaseName);
                console.error('   Collection exists:', await mongoose.connection.db.listCollections({name: 'settings'}).hasNext());
                
                return res.status(500).json({
                    success: false,
                    message: 'Settings not found in database. Database may not be initialized properly.'
                });
            }
            
            console.log('✅ Settings loaded for auth check');
            
            // Buscar en la lista de firebase_admins
            let adminConfig = null;
            
            if (settings.firebase_admins && settings.firebase_admins.length > 0) {
                adminConfig = settings.firebase_admins.find(admin => 
                    admin.uid === uid && admin.is_active
                );
            }
            
            // Fallback: verificar el admin_firebase_uid legacy
            if (!adminConfig && settings.admin_firebase_uid === uid) {
                // Migrar automáticamente al nuevo sistema
                adminConfig = {
                    uid: uid,
                    email: decodedToken.email,
                    name: decodedToken.name || 'Admin',
                    role: 'super_admin',
                    permissions: {
                        dashboard: true,
                        users: true,
                        providers: true,
                        trips: true,
                        settings: true,
                        reports: true,
                        payments: true
                    },
                    is_active: true
                };
                
                // Agregar a la lista
                if (!settings.firebase_admins) {
                    settings.firebase_admins = [];
                }
                settings.firebase_admins.push(adminConfig);
                await settings.save();
                
                console.log('✓ Migrated legacy admin to new system');
            }
            
            // Si no se encontró ningún admin configurado
            if (!adminConfig) {
                console.log('⚠️  No admin Firebase UID configured!');
                console.log('📝 To set this user as admin, run:');
                console.log(`   node scripts/setup-admin-uid.js ${uid}`);
                
                return res.status(403).json({
                    success: false,
                    message: `Admin UID not configured. Your UID is: ${uid}. Contact system administrator.`,
                    uid: uid,
                    email: decodedToken.email,
                    setup_required: true
                });
            }
            
            console.log('✅ Admin login successful');
            
            // Buscar o crear el admin en la base de datos
            const Admin = require('mongoose').model('admin');
            let adminUser = await Admin.findOne({ email: decodedToken.email });
            
            if (!adminUser) {
                // Crear admin si no existe
                adminUser = new Admin({
                    name: decodedToken.name || 'Admin',
                    email: decodedToken.email,
                    firebase_uid: uid,
                    type: 1, // Super admin
                    is_approved: true
                });
                await adminUser.save();
                console.log('✓ New admin user created in database');
            }
            
            // Actualizar última fecha de login
            const adminIndex = settings.firebase_admins.findIndex(a => a.uid === uid);
            if (adminIndex !== -1) {
                settings.firebase_admins[adminIndex].last_login = new Date();
                await settings.save();
            }
            
            // Crear sesión tradicional para compatibilidad con el dashboard
            req.session.userid = adminUser._id;
            req.session.email = adminUser.email;
            req.session.name = adminUser.name;
            req.session.type = adminUser.type;
            req.session.firebase_uid = uid;
            req.session.role = adminConfig.role;
            req.session.permissions = adminConfig.permissions;
            
            console.log('✓ Session created for admin:', adminUser.email);
            console.log('✓ Role:', adminConfig.role);
            
            // IMPORTANTE: Guardar la sesión antes de enviar la respuesta
            req.session.save((err) => {
                if (err) {
                    console.error('❌ Error saving session:', err);
                    return res.status(500).json({
                        success: false,
                        message: 'Error saving session'
                    });
                }
                
                console.log('✓ Session saved successfully');
                
                // Token válido y es admin
                res.json({
                    success: true,
                    user: {
                        id: adminUser._id,
                        uid: uid,
                        email: decodedToken.email,
                        name: decodedToken.name,
                        picture: decodedToken.picture,
                        role: adminConfig.role,
                        permissions: adminConfig.permissions
                    }
                });
            });
            
        } catch (error) {
            console.error('❌ Auth verification error:', error.message);
            console.error('❌ Stack trace:', error.stack);
            
            // Si el error es porque no existe el service account key
            if (error.message.includes('Firebase not configured')) {
                return res.status(500).json({
                    success: false,
                    message: 'Firebase Admin SDK not configured. Please add serviceAccountKey.json',
                    setup_required: true
                });
            }
            
            res.status(500).json({
                success: false,
                message: 'Auth error: ' + error.message,
                error: error.toString()
            });
        }
    });
    
    // Endpoint de logout con limpieza de sesión
    app.route('/admin/auth/logout').post(function(req, res) {
        try {
            // Destruir sesión del servidor
            if (req.session) {
                req.session.destroy(function(err) {
                    if (err) {
                        console.error('Error destroying session:', err);
                    }
                });
            }
            
            console.log('✓ Admin logged out successfully');
            
            res.json({
                success: true,
                message: 'Logged out successfully'
            });
        } catch (error) {
            console.error('Logout error:', error);
            res.status(500).json({
                success: false,
                message: 'Error during logout'
            });
        }
    });
    
    // Endpoint para verificar permisos
    app.route('/admin/auth/check-permission').post(function(req, res) {
        try {
            const { permission } = req.body;
            
            if (!req.session || !req.session.userid) {
                return res.status(401).json({
                    success: false,
                    message: 'Not authenticated'
                });
            }
            
            const hasPermission = req.session.permissions && 
                                 req.session.permissions[permission] === true;
            
            res.json({
                success: true,
                hasPermission: hasPermission,
                role: req.session.role
            });
        } catch (error) {
            console.error('Permission check error:', error);
            res.status(500).json({
                success: false,
                message: 'Error checking permission'
            });
        }
    });
};
