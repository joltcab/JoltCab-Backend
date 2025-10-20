const mongoose = require('mongoose');
require('dotenv').config();

// Conectar a MongoDB
const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/joltcab';

mongoose.connect(mongoUri, {
    useNewUrlParser: true,
    useUnifiedTopology: true
});

const db = mongoose.connection;

// Todas las URLs disponibles para el superadmin
const ALL_URLS = [
    'today_requests',
    'requests',
    'trip_map',
    'trip_invoice',
    'chat_history',
    'schedules',
    'reviews',
    'review_detail',
    'cancelation_reasons',
    'mapview',
    'provider_track',
    'all_city',
    'online_providers',
    'approved_providers',
    'pending_for_approvel',
    'profile_detail_edit',
    'provider_vehicle_list',
    'edit_vehicle_detail',
    'vehicle_document_list',
    'provider_vehicle_documents_edit',
    'provider_documents_edit',
    'provider_bank_detail',
    'history_pr',
    'proivder_documents',
    'users',
    'declined_users',
    'customer_detail_edit',
    'history_u',
    'referral_history',
    'user_documents',
    'corporate',
    'edit_corporate',
    'dispatcher',
    'edit_dispatcher',
    'admin_dispatcher_bank_detail',
    'hotel',
    'edit_hotel',
    'partner',
    'partner_detail',
    'partner_vehicle_list',
    'partner_provider_list',
    'admin_partner_bank_detail',
    'service_types',
    'edit_service_form',
    'add_service_form',
    'country',
    'edit_country_form',
    'add_country_form',
    'city',
    'add_city_form',
    'edit_city_form',
    'city_type',
    'edit_city_type_form',
    'add_city_type_form',
    'trip_earning',
    'statement_provider_earning',
    'daily_earning',
    'statement_provider_daily_earning',
    'weekly_earning',
    'statement_provider_weekly_earning',
    'admin_partner_earning',
    'wallet_history',
    'referral_report',
    'languages',
    'promotions',
    'add_promo_form',
    'promocodeedit',
    'promo_used_info',
    'documents',
    'edit_document_form',
    'add_document_form',
    'email',
    'sms',
    'admin_list',
    'add_admin',
    'edit_admin',
    'settings',
    'installation_settings',
    'send_mass_notification',
    'dashboard'
];

db.on('error', console.error.bind(console, 'connection error:'));
db.once('open', async function() {
    console.log('✅ Connected to MongoDB');
    
    try {
        const adminsCollection = db.collection('admins');
        
        // Actualizar el superadmin
        const result = await adminsCollection.updateOne(
            { email: 'admin@joltcab.com' },
            { 
                $set: { 
                    url_array: ALL_URLS,
                    updated_at: new Date()
                } 
            }
        );
        
        if (result.matchedCount === 0) {
            console.log('❌ No se encontró el admin con email admin@joltcab.com');
        } else if (result.modifiedCount === 0) {
            console.log('⚠️  El admin ya tenía todos los permisos');
        } else {
            console.log('');
            console.log('🎉 ¡Permisos actualizados exitosamente!');
            console.log('');
            console.log(`✅ Se agregaron ${ALL_URLS.length} permisos al superadmin`);
            console.log('');
            console.log('📊 Permisos principales:');
            console.log('   - Dashboard y estadísticas');
            console.log('   - Gestión de viajes y solicitudes');
            console.log('   - Proveedores y conductores');
            console.log('   - Usuarios y clientes');
            console.log('   - Servicios y tipos de vehículos');
            console.log('   - Países y ciudades');
            console.log('   - Ganancias y reportes');
            console.log('   - Promociones y wallet');
            console.log('   - Configuraciones del sistema');
            console.log('   - Administración de admins');
        }
        
    } catch (error) {
        console.error('❌ Error:', error);
    } finally {
        await mongoose.connection.close();
        console.log('');
        console.log('👋 Conexión cerrada');
        process.exit(0);
    }
});
