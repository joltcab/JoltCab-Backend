const admin = require('../../config/firebase');
const Settings = require('mongoose').model('settings');

// Middleware para verificar token de Firebase
exports.verifyFirebaseToken = async function(req, res, next) {
    try {
        const token = req.headers.authorization?.split('Bearer ')[1];
        
        if (!token) {
            return res.status(401).json({
                success: false,
                message: 'No authentication token provided'
            });
        }

        // Verificar el token con Firebase
        const decodedToken = await admin.auth().verifyIdToken(token);
        const uid = decodedToken.uid;
        
        // Verificar que el UID es del admin
        const settings = await Settings.findOne({});
        
        if (!settings) {
            return res.status(500).json({
                success: false,
                message: 'Settings not found'
            });
        }
        
        if (settings.admin_firebase_uid !== uid) {
            return res.status(403).json({
                success: false,
                message: 'Unauthorized: Not an admin user'
            });
        }
        
        // Agregar info del usuario a la request
        req.firebaseUser = {
            uid: uid,
            email: decodedToken.email,
            name: decodedToken.name
        };
        
        next();
    } catch (error) {
        console.error('Firebase auth error:', error);
        return res.status(401).json({
            success: false,
            message: 'Invalid or expired token'
        });
    }
};
