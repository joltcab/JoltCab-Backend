const admin = require('firebase-admin');

try {
    let serviceAccount;
    const path = require('path');
    const fs = require('fs');
    
    // Intentar primero el archivo local (desarrollo)
    const serviceAccountPath = path.join(__dirname, 'firebase', 'serviceAccountKey.json');
    
    if (fs.existsSync(serviceAccountPath)) {
        serviceAccount = require('./firebase/serviceAccountKey.json');
        console.log('✓ Using Firebase credentials from local file (development)');
    } 
    // Si no existe el archivo, usar el secret (producción)
    else if (process.env.FIREBASE_SERVICE_ACCOUNT) {
        try {
            // Limpiar el string por si tiene espacios extra o saltos de línea
            const cleanSecret = process.env.FIREBASE_SERVICE_ACCOUNT.trim();
            serviceAccount = JSON.parse(cleanSecret);
            console.log('✓ Using Firebase credentials from environment variable (production)');
        } catch (parseError) {
            console.error('✗ Error parsing FIREBASE_SERVICE_ACCOUNT:', parseError.message);
            console.error('✗ Secret value starts with:', process.env.FIREBASE_SERVICE_ACCOUNT.substring(0, 50));
            throw new Error('Invalid FIREBASE_SERVICE_ACCOUNT format. Please check the secret in Replit.');
        }
    } 
    else {
        throw new Error('Firebase credentials not found. Add serviceAccountKey.json or set FIREBASE_SERVICE_ACCOUNT secret.');
    }

    // Initialize Firebase Admin SDK
    admin.initializeApp({
        credential: admin.credential.cert(serviceAccount),
        databaseURL: "https://joltcab-9cdde-default-rtdb.firebaseio.com"
    });

    console.log('✓ Firebase Admin SDK initialized successfully');
    
    module.exports = admin;
    
} catch (error) {
    console.error('✗ Error initializing Firebase Admin SDK:', error.message);
    
    // Export a dummy object to prevent crashes
    module.exports = {
        auth: () => ({
            verifyIdToken: () => Promise.reject(new Error('Firebase initialization failed: ' + error.message))
        })
    };
}
