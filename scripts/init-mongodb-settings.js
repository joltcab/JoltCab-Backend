#!/usr/bin/env node

/**
 * Script para inicializar el documento de settings en MongoDB
 * Se ejecuta automáticamente si el documento no existe
 */

const mongoose = require('mongoose');
require('dotenv').config();

// Cargar el modelo de settings
require('../app/models/admin_settings');
const Settings = mongoose.model('settings');

async function initializeSettings() {
    try {
        // Conectar a MongoDB usando MONGODB_URI o config
        const mongoUri = process.env.MONGODB_URI || require('../config/env/development').db;
        
        console.log('📦 Conectando a MongoDB...');
        await mongoose.connect(mongoUri, {
            maxPoolSize: 10,
            serverSelectionTimeoutMS: 30000,
            socketTimeoutMS: 45000,
            family: 4
        });
        
        console.log('✅ Conectado a MongoDB');
        
        // Verificar si ya existe un documento de settings
        const existingSettings = await Settings.findOne({});
        
        if (existingSettings) {
            console.log('✅ El documento de settings ya existe');
            console.log('   ID:', existingSettings._id);
            console.log('   App Name:', existingSettings.app_name || 'JoltCab');
            process.exit(0);
        }
        
        // Crear documento de settings inicial
        console.log('🔧 Creando documento de settings inicial...');
        
        const initialSettings = new Settings({
            app_name: 'JoltCab',
            countryname: 'United States',
            adminCurrencyCode: 'USD',
            adminCurrency: '$',
            adminTimeZone: 'America/New_York',
            
            // Notificaciones
            sms_notification: false,
            email_notification: false,
            push_notification: false,
            
            // Email settings
            contactUsEmail: 'support@joltcab.com',
            admin_email: 'admin@joltcab.com',
            
            // Configuración de búsqueda
            default_Search_radious: 10,
            provider_timeout: 60,
            
            // Provider settings
            provider_offline_min: 30,
            find_nearest_driver_type: 1,
            request_send_to_no_of_providers: 5,
            
            // Features
            is_tip: true,
            is_toll: true,
            is_show_estimation_in_provider_app: true,
            is_show_estimation_in_user_app: true,
            
            // Panel names
            partner_panel_name: 'Partner Panel',
            dispatcher_panel_name: 'Dispatcher Panel',
            hotel_panel_name: 'Hotel Panel',
            
            // Debug
            is_debug_log: true,
            
            // Firebase admins array (vacío por ahora)
            firebase_admins: [],
            
            // Legacy admin UID (vacío, se configurará en primer login)
            admin_firebase_uid: ''
        });
        
        await initialSettings.save();
        
        console.log('✅ Documento de settings creado exitosamente');
        console.log('   ID:', initialSettings._id);
        console.log('\n📝 Nota: El primer usuario que haga login con Google será');
        console.log('   agregado automáticamente como admin.');
        
        process.exit(0);
        
    } catch (error) {
        console.error('❌ Error al inicializar settings:', error);
        process.exit(1);
    }
}

// Ejecutar
initializeSettings();
