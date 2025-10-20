/**
 * Script para corregir los Basic App Settings del Admin
 * Ejecutar: node fix_admin_settings.js
 */

const mongoose = require('mongoose');

// Configuración de conexión
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/joltcab';

// Conectar a MongoDB
mongoose.connect(MONGODB_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true
}).then(() => {
    console.log('✅ Conectado a MongoDB');
    fixSettings();
}).catch(err => {
    console.error('❌ Error conectando a MongoDB:', err);
    process.exit(1);
});

async function fixSettings() {
    try {
        const Settings = mongoose.model('Settings');
        
        // Buscar el documento de settings
        let setting = await Settings.findOne({});
        
        if (!setting) {
            console.log('⚠️  No se encontró documento de Settings. Creando uno nuevo...');
            setting = new Settings();
        }

        console.log('\n📋 Configuración actual:');
        console.log('Admin Country:', setting.countryname || '(vacío)');
        console.log('Admin Currency Code:', setting.adminCurrencyCode || '(vacío)');
        console.log('Admin Currency:', setting.adminCurrency || '(vacío)');
        console.log('Admin TimeZone:', setting.adminTimeZone || '(vacío)');
        console.log('Display Date Timezone:', setting.timezone_for_display_date || '(vacío)');

        console.log('\n🔧 Configurando valores por defecto para JoltCab (USA)...\n');

        // Configurar valores por defecto para USA
        setting.countryname = 'United States';
        setting.adminCurrencyCode = 'USD';
        setting.adminCurrency = '$';
        setting.adminTimeZone = 'America/New_York'; // Eastern Time
        setting.timezone_for_display_date = 'America/New_York';
        
        // También configurar la ubicación por defecto (Nueva York)
        if (!setting.location || setting.location.length === 0) {
            setting.location = [40.7128, -74.0060]; // NYC coordinates
        }

        await setting.save();

        console.log('✅ Configuración actualizada exitosamente!\n');
        console.log('📋 Nueva configuración:');
        console.log('Admin Country:', setting.countryname);
        console.log('Admin Currency Code:', setting.adminCurrencyCode);
        console.log('Admin Currency:', setting.adminCurrency);
        console.log('Admin TimeZone:', setting.adminTimeZone);
        console.log('Display Date Timezone:', setting.timezone_for_display_date);
        console.log('Location:', setting.location);

        console.log('\n✨ ¡Listo! Ahora puedes editar estos valores desde el panel de admin.');
        console.log('📍 Ruta: /settings en el panel de administración\n');

        mongoose.connection.close();
        process.exit(0);

    } catch (error) {
        console.error('❌ Error actualizando settings:', error);
        mongoose.connection.close();
        process.exit(1);
    }
}
