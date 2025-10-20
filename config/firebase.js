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
    // Opción 1: Base64 encoded service account (más confiable para Railway)
    else if (process.env.FIREBASE_SERVICE_ACCOUNT_BASE64) {
        try {
            const decoded = Buffer.from(process.env.FIREBASE_SERVICE_ACCOUNT_BASE64, 'base64').toString('utf8');
            serviceAccount = JSON.parse(decoded);
            console.log('✓ Using Firebase credentials from Base64 (production)');
        } catch (parseError) {
            console.error('✗ Error parsing FIREBASE_SERVICE_ACCOUNT_BASE64:', parseError.message);
            throw new Error('Invalid FIREBASE_SERVICE_ACCOUNT_BASE64 format');
        }
    }
    // Opción 2: Variables individuales (recomendado para Railway)
    else if (process.env.FIREBASE_PROJECT_ID && process.env.FIREBASE_PRIVATE_KEY && process.env.FIREBASE_CLIENT_EMAIL) {
        serviceAccount = {
            type: "service_account",
            project_id: process.env.FIREBASE_PROJECT_ID,
            private_key: process.env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, '\n'),
            client_email: process.env.FIREBASE_CLIENT_EMAIL
        };
        console.log('✓ Using Firebase credentials from individual environment variables (production)');
    }
    // Opción 3: JSON completo (fallback)
    else if (process.env.FIREBASE_SERVICE_ACCOUNT) {
        try {
            // Limpiar el string por si tiene espacios extra o saltos de línea
            const cleanSecret = process.env.FIREBASE_SERVICE_ACCOUNT.trim();
            serviceAccount = JSON.parse(cleanSecret);
            console.log('✓ Using Firebase credentials from FIREBASE_SERVICE_ACCOUNT (production)');
        } catch (parseError) {
            console.error('✗ Error parsing FIREBASE_SERVICE_ACCOUNT:', parseError.message);
            console.error('✗ Secret value starts with:', process.env.FIREBASE_SERVICE_ACCOUNT.substring(0, 50));
            throw new Error('Invalid FIREBASE_SERVICE_ACCOUNT format. Use individual variables instead: FIREBASE_PROJECT_ID, FIREBASE_PRIVATE_KEY, FIREBASE_CLIENT_EMAIL');
        }
    } 
    else {
        throw new Error('Firebase credentials not found. Add serviceAccountKey.json or set FIREBASE_PROJECT_ID, FIREBASE_PRIVATE_KEY, and FIREBASE_CLIENT_EMAIL.');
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
