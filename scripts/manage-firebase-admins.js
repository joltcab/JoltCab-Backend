#!/usr/bin/env node

/**
 * Script para gestionar múltiples administradores con Firebase UIDs
 * 
 * Uso:
 *   node scripts/manage-firebase-admins.js add <uid> <email> [role]
 *   node scripts/manage-firebase-admins.js remove <uid>
 *   node scripts/manage-firebase-admins.js list
 *   node scripts/manage-firebase-admins.js update-permissions <uid> <permission> <value>
 *   node scripts/manage-firebase-admins.js enable-2fa <uid>
 */

const mongoose = require('mongoose');
const path = require('path');

// Configurar NODE_ENV si no está definido
if (!process.env.NODE_ENV) {
    process.env.NODE_ENV = 'production';
}

// Cargar configuración
const config = require('../config/config');

// Conectar a MongoDB
mongoose.connect(config.db, {
    useNewUrlParser: true,
    useUnifiedTopology: true
});

// Cargar modelo
require('../app/models/admin_settings');
const Settings = mongoose.model('settings');

const commands = {
    add: async (uid, email, role = 'admin') => {
        try {
            const settings = await Settings.findOne({});
            
            if (!settings) {
                console.error('❌ Settings not found in database');
                process.exit(1);
            }
            
            // Verificar si ya existe
            if (settings.firebase_admins && settings.firebase_admins.find(a => a.uid === uid)) {
                console.error('❌ Admin with this UID already exists');
                process.exit(1);
            }
            
            // Validar rol
            const validRoles = ['super_admin', 'admin', 'moderator'];
            if (!validRoles.includes(role)) {
                console.error(`❌ Invalid role. Must be one of: ${validRoles.join(', ')}`);
                process.exit(1);
            }
            
            // Definir permisos según el rol
            let permissions = {};
            switch(role) {
                case 'super_admin':
                    permissions = {
                        dashboard: true,
                        users: true,
                        providers: true,
                        trips: true,
                        settings: true,
                        reports: true,
                        payments: true
                    };
                    break;
                case 'admin':
                    permissions = {
                        dashboard: true,
                        users: true,
                        providers: true,
                        trips: true,
                        settings: false,
                        reports: true,
                        payments: false
                    };
                    break;
                case 'moderator':
                    permissions = {
                        dashboard: true,
                        users: true,
                        providers: false,
                        trips: true,
                        settings: false,
                        reports: true,
                        payments: false
                    };
                    break;
            }
            
            // Agregar nuevo admin
            if (!settings.firebase_admins) {
                settings.firebase_admins = [];
            }
            
            settings.firebase_admins.push({
                uid: uid,
                email: email,
                role: role,
                permissions: permissions,
                is_active: true,
                created_at: new Date()
            });
            
            await settings.save();
            
            console.log('✅ Admin added successfully!');
            console.log('   UID:', uid);
            console.log('   Email:', email);
            console.log('   Role:', role);
            console.log('   Permissions:', JSON.stringify(permissions, null, 2));
            
        } catch (error) {
            console.error('❌ Error adding admin:', error.message);
            process.exit(1);
        }
    },
    
    remove: async (uid) => {
        try {
            const settings = await Settings.findOne({});
            
            if (!settings || !settings.firebase_admins) {
                console.error('❌ No admins found');
                process.exit(1);
            }
            
            const initialLength = settings.firebase_admins.length;
            settings.firebase_admins = settings.firebase_admins.filter(a => a.uid !== uid);
            
            if (settings.firebase_admins.length === initialLength) {
                console.error('❌ Admin with this UID not found');
                process.exit(1);
            }
            
            await settings.save();
            
            console.log('✅ Admin removed successfully!');
            console.log('   UID:', uid);
            
        } catch (error) {
            console.error('❌ Error removing admin:', error.message);
            process.exit(1);
        }
    },
    
    list: async () => {
        try {
            const settings = await Settings.findOne({});
            
            if (!settings) {
                console.error('❌ Settings not found');
                process.exit(1);
            }
            
            console.log('\n📋 Firebase Admins:\n');
            
            // Mostrar admin legacy si existe
            if (settings.admin_firebase_uid) {
                console.log('🔸 Legacy Admin:');
                console.log('   UID:', settings.admin_firebase_uid);
                console.log('   (Consider migrating to new system)\n');
            }
            
            // Mostrar admins del nuevo sistema
            if (settings.firebase_admins && settings.firebase_admins.length > 0) {
                settings.firebase_admins.forEach((admin, index) => {
                    console.log(`${index + 1}. ${admin.email}`);
                    console.log('   UID:', admin.uid);
                    console.log('   Role:', admin.role);
                    console.log('   Active:', admin.is_active ? '✓' : '✗');
                    console.log('   2FA:', admin.two_factor_enabled ? '✓' : '✗');
                    console.log('   Last Login:', admin.last_login || 'Never');
                    console.log('   Permissions:', Object.keys(admin.permissions || {})
                        .filter(k => admin.permissions[k])
                        .join(', '));
                    console.log('');
                });
            } else {
                console.log('   No admins configured in new system');
            }
            
        } catch (error) {
            console.error('❌ Error listing admins:', error.message);
            process.exit(1);
        }
    },
    
    'update-permissions': async (uid, permission, value) => {
        try {
            const settings = await Settings.findOne({});
            
            if (!settings || !settings.firebase_admins) {
                console.error('❌ No admins found');
                process.exit(1);
            }
            
            const admin = settings.firebase_admins.find(a => a.uid === uid);
            
            if (!admin) {
                console.error('❌ Admin with this UID not found');
                process.exit(1);
            }
            
            const boolValue = value === 'true' || value === '1';
            
            if (!admin.permissions) {
                admin.permissions = {};
            }
            
            admin.permissions[permission] = boolValue;
            
            await settings.save();
            
            console.log('✅ Permission updated successfully!');
            console.log('   UID:', uid);
            console.log('   Permission:', permission);
            console.log('   Value:', boolValue);
            
        } catch (error) {
            console.error('❌ Error updating permissions:', error.message);
            process.exit(1);
        }
    },
    
    'enable-2fa': async (uid) => {
        try {
            const speakeasy = require('speakeasy');
            const qrcode = require('qrcode');
            
            const settings = await Settings.findOne({});
            
            if (!settings || !settings.firebase_admins) {
                console.error('❌ No admins found');
                process.exit(1);
            }
            
            const admin = settings.firebase_admins.find(a => a.uid === uid);
            
            if (!admin) {
                console.error('❌ Admin with this UID not found');
                process.exit(1);
            }
            
            // Generar secret para 2FA
            const secret = speakeasy.generateSecret({
                name: `JoltCab Admin (${admin.email})`,
                issuer: 'JoltCab'
            });
            
            admin.two_factor_secret = secret.base32;
            admin.two_factor_enabled = true;
            
            await settings.save();
            
            console.log('✅ 2FA enabled successfully!');
            console.log('   UID:', uid);
            console.log('   Email:', admin.email);
            console.log('\n📱 Scan this QR code with your authenticator app:\n');
            
            // Generar QR code
            const qrCodeUrl = await qrcode.toDataURL(secret.otpauth_url);
            console.log('   QR Code URL:', secret.otpauth_url);
            console.log('\n   Or enter this secret manually:', secret.base32);
            
        } catch (error) {
            if (error.code === 'MODULE_NOT_FOUND') {
                console.error('❌ Please install required packages:');
                console.error('   npm install speakeasy qrcode');
            } else {
                console.error('❌ Error enabling 2FA:', error.message);
            }
            process.exit(1);
        }
    }
};

// Main
const command = process.argv[2];
const args = process.argv.slice(3);

if (!command || !commands[command]) {
    console.log('Usage:');
    console.log('  node scripts/manage-firebase-admins.js add <uid> <email> [role]');
    console.log('  node scripts/manage-firebase-admins.js remove <uid>');
    console.log('  node scripts/manage-firebase-admins.js list');
    console.log('  node scripts/manage-firebase-admins.js update-permissions <uid> <permission> <value>');
    console.log('  node scripts/manage-firebase-admins.js enable-2fa <uid>');
    console.log('\nRoles: super_admin, admin, moderator');
    console.log('Permissions: dashboard, users, providers, trips, settings, reports, payments');
    process.exit(1);
}

// Ejecutar comando
commands[command](...args).then(() => {
    mongoose.connection.close();
    process.exit(0);
}).catch(error => {
    console.error('Error:', error);
    mongoose.connection.close();
    process.exit(1);
});
