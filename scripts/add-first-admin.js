#!/usr/bin/env node

const mongoose = require('mongoose');
require('dotenv').config();
require('../app/models/admin_settings');

async function addFirstAdmin() {
    try {
        const mongoUri = process.env.MONGODB_URI;
        console.log('📦 Conectando a MongoDB...');
        
        await mongoose.connect(mongoUri, {
            maxPoolSize: 10,
            serverSelectionTimeoutMS: 30000
        });
        
        console.log('✅ Conectado');
        
        const Settings = mongoose.model('settings');
        const settings = await Settings.findOne({});
        
        if (!settings) {
            console.error('❌ No se encontró el documento de settings');
            process.exit(1);
        }
        
        const adminUID = 'ekdISmrCcMQyF1lDEvrOdX4hSnp2';
        const adminEmail = 'joltcab@gmail.com';
        
        // Verificar si ya existe
        const existingAdmin = settings.firebase_admins?.find(a => a.uid === adminUID);
        
        if (existingAdmin) {
            console.log('✅ El admin ya está configurado');
        } else {
            // Agregar el primer admin
            if (!settings.firebase_admins) {
                settings.firebase_admins = [];
            }
            
            settings.firebase_admins.push({
                uid: adminUID,
                email: adminEmail,
                name: 'Super Admin',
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
                is_active: true,
                created_at: new Date()
            });
            
            await settings.save();
            console.log('✅ Primer admin agregado exitosamente');
            console.log('   Email:', adminEmail);
            console.log('   UID:', adminUID);
            console.log('   Role: super_admin');
        }
        
        await mongoose.connection.close();
        process.exit(0);
        
    } catch (error) {
        console.error('❌ Error:', error);
        process.exit(1);
    }
}

addFirstAdmin();
