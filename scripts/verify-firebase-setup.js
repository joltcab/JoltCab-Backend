const fs = require('fs');
const path = require('path');

console.log('🔍 Verificando configuración de Firebase...\n');

const serviceAccountPath = path.join(__dirname, '../config/firebase/serviceAccountKey.json');

// Check 1: Service Account Key exists
console.log('1️⃣ Verificando Service Account Key...');
if (!fs.existsSync(serviceAccountPath)) {
    console.log('   ❌ Service Account Key NO encontrado');
    console.log('   📍 Debe estar en: config/firebase/serviceAccountKey.json');
    console.log('   📥 Descárgalo desde Firebase Console → Settings → Service accounts');
    console.log('');
    process.exit(1);
}
console.log('   ✅ Service Account Key encontrado\n');

// Check 2: Valid JSON
console.log('2️⃣ Verificando formato del archivo...');
try {
    const serviceAccount = require(serviceAccountPath);
    
    // Verify required fields
    const requiredFields = ['type', 'project_id', 'private_key_id', 'private_key', 'client_email'];
    const missingFields = requiredFields.filter(field => !serviceAccount[field]);
    
    if (missingFields.length > 0) {
        console.log('   ❌ El archivo JSON no es válido');
        console.log('   📋 Campos faltantes:', missingFields.join(', '));
        console.log('');
        process.exit(1);
    }
    
    console.log('   ✅ Archivo JSON válido');
    console.log('   📋 Project ID:', serviceAccount.project_id);
    console.log('   📧 Client Email:', serviceAccount.client_email);
    console.log('');
} catch (error) {
    console.log('   ❌ Error al leer el archivo:', error.message);
    console.log('');
    process.exit(1);
}

// Check 3: Try to initialize Firebase
console.log('3️⃣ Intentando inicializar Firebase Admin SDK...');
try {
    const admin = require('firebase-admin');
    const serviceAccount = require(serviceAccountPath);
    
    // Check if already initialized
    if (admin.apps.length === 0) {
        admin.initializeApp({
            credential: admin.credential.cert(serviceAccount),
            databaseURL: "https://joltcab-9cdde-default-rtdb.firebaseio.com"
        });
        console.log('   ✅ Firebase Admin SDK inicializado correctamente');
    } else {
        console.log('   ✅ Firebase Admin SDK ya estaba inicializado');
    }
    console.log('');
} catch (error) {
    console.log('   ❌ Error al inicializar Firebase:', error.message);
    console.log('');
    process.exit(1);
}

// Check 4: Replit domain
console.log('4️⃣ Verificando dominio de Replit...');
const domain = process.env.REPLIT_DEV_DOMAIN || process.env.REPLIT_DOMAINS;
if (!domain) {
    console.log('   ⚠️  No se detectó dominio de Replit (puede ser normal en local)');
} else {
    console.log('   ✅ Dominio detectado:', domain);
    console.log('');
    console.log('   📋 IMPORTANTE: Agrega este dominio en Firebase Console:');
    console.log('   🔗 https://console.firebase.google.com/');
    console.log('   📍 Authentication → Settings → Authorized domains');
    console.log('   ➕ Click "Add domain" y agrega (sin https://):');
    console.log('');
    console.log('      ' + domain);
    console.log('');
}

console.log('═══════════════════════════════════════════════════════════');
console.log('✅ CONFIGURACIÓN DE FIREBASE COMPLETADA');
console.log('═══════════════════════════════════════════════════════════');
console.log('');
console.log('📋 Próximos pasos:');
console.log('1. ✅ Service Account Key configurado');
console.log('2. ⚠️  Verifica que el dominio esté autorizado en Firebase Console');
console.log('3. 🔄 Reinicia el servidor para aplicar cambios');
console.log('4. 🎯 Intenta hacer login con Google');
console.log('');
console.log('Si es tu primer login con Google:');
console.log('- Verás un error de autorización (normal)');
console.log('- Copia el Firebase UID del error');
console.log('- Ejecuta: node scripts/setup-admin-uid.js <tu-uid>');
console.log('');
