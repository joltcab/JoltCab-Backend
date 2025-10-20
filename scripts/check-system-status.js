const mongoose = require('mongoose');
require('dotenv').config();

const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/joltcab';

mongoose.connect(mongoUri, {
    useNewUrlParser: true,
    useUnifiedTopology: true
});

const db = mongoose.connection;

db.on('error', console.error.bind(console, 'connection error:'));
db.once('open', async function() {
    console.log('\n🔍 Verificando estado del sistema JoltCab...\n');
    
    try {
        // Verificar Settings
        const settings = await db.collection('settings').findOne({});
        console.log('⚙️  CONFIGURACIÓN:');
        if (settings) {
            console.log(`   ✅ countryname: ${settings.countryname || 'NO CONFIGURADO'}`);
            console.log(`   ✅ app_name: ${settings.app_name || 'NO CONFIGURADO'}`);
            console.log(`   ✅ currency: ${settings.adminCurrency || settings.currency || 'NO CONFIGURADO'}`);
        } else {
            console.log('   ❌ No hay configuración en la base de datos');
        }
        
        // Verificar Admin
        const admin = await db.collection('admins').findOne({ email: 'admin@joltcab.com' });
        console.log('\n👤 SUPERADMIN:');
        if (admin) {
            console.log(`   ✅ Email: ${admin.email}`);
            console.log(`   ✅ Username: ${admin.username}`);
            console.log(`   ✅ Type: ${admin.type} (${admin.type === 1 ? 'Superadmin' : 'Admin'})`);
            console.log(`   ✅ Permisos: ${admin.url_array ? admin.url_array.length : 0} URLs`);
            console.log(`   ✅ Activo: ${admin.is_active ? 'Sí' : 'No'}`);
        } else {
            console.log('   ❌ No se encontró el admin');
        }
        
        // Verificar Servicios
        const services = await db.collection('types').countDocuments();
        console.log('\n🚗 SERVICIOS:');
        console.log(`   ${services > 0 ? '✅' : '❌'} Total: ${services} servicios`);
        
        // Verificar Países
        const countries = await db.collection('countries').countDocuments();
        console.log('\n🌍 PAÍSES:');
        console.log(`   ${countries > 0 ? '✅' : '❌'} Total: ${countries} países`);
        
        // Verificar Ciudades
        const cities = await db.collection('cities').countDocuments();
        console.log('\n🏙️  CIUDADES:');
        console.log(`   ${cities > 0 ? '✅' : '❌'} Total: ${cities} ciudades`);
        
        // Verificar Usuarios
        const users = await db.collection('users').countDocuments();
        console.log('\n👥 USUARIOS:');
        console.log(`   Total: ${users} usuarios`);
        
        // Verificar Proveedores
        const providers = await db.collection('providers').countDocuments();
        console.log('\n🚕 PROVEEDORES:');
        console.log(`   Total: ${providers} proveedores`);
        
        // Verificar Viajes
        const trips = await db.collection('trips').countDocuments();
        console.log('\n🗺️  VIAJES:');
        console.log(`   Total: ${trips} viajes`);
        
        console.log('\n' + '='.repeat(50));
        console.log('\n📊 RESUMEN:');
        
        const issues = [];
        if (!settings || !settings.countryname) issues.push('Falta configuración de país');
        if (!admin) issues.push('No hay superadmin');
        if (services === 0) issues.push('No hay servicios configurados');
        if (countries === 0) issues.push('No hay países');
        if (cities === 0) issues.push('No hay ciudades');
        
        if (issues.length === 0) {
            console.log('✅ Sistema configurado correctamente');
            console.log('\n🌐 Puedes acceder al dashboard en:');
            console.log('   http://localhost:5001/admin');
            console.log('\n🔐 Credenciales:');
            console.log('   Email: admin@joltcab.com');
            console.log('   Password: @Odg4383@');
        } else {
            console.log('⚠️  Problemas encontrados:');
            issues.forEach(issue => console.log(`   - ${issue}`));
        }
        
    } catch (error) {
        console.error('\n❌ Error:', error);
    } finally {
        await mongoose.connection.close();
        console.log('\n👋 Verificación completada\n');
        process.exit(0);
    }
});
