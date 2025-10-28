/**
 * Script para eliminar registros spam de la base de datos
 * Ejecutar: node scripts/delete-spam-user.js
 */

require('dotenv').config();
const mongoose = require('mongoose');

// Conectar a la base de datos
const MONGODB_URI = process.env.MONGODB_URI || process.env.DATABASE_URL || 'mongodb://localhost:27017/joltcab';

console.log('\n🔍 Buscando registros spam en la base de datos...\n');

mongoose.connect(MONGODB_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true
}).then(async () => {
    console.log('✅ Conectado a MongoDB\n');

    // Cargar modelos
    require('../app/models/user');
    require('../app/models/provider');
    
    const User = mongoose.model('user');
    const Provider = mongoose.model('provider');

    // Patrones de spam a buscar
    const spamPatterns = [
        /\$\d+.*credit/i,
        /motorolapromocionesmm/i,
        /b0315b347b3b7d23de2ce54ccf35d8ea/i,
        /https?:\/\//i,
        /\*{3,}/,
        /х{3,}/,
        /hs=/i,
        /voim\d+/i
    ];

    let totalDeleted = 0;

    // Buscar en usuarios
    console.log('📋 Buscando en tabla de usuarios...\n');
    
    const users = await User.find({});
    console.log(`   Total usuarios en DB: ${users.length}`);

    for (const user of users) {
        const fullName = `${user.first_name || ''} ${user.last_name || ''} ${user.email || ''}`.toLowerCase();
        
        let isSpam = false;
        let matchedPattern = '';

        for (const pattern of spamPatterns) {
            if (pattern.test(fullName)) {
                isSpam = true;
                matchedPattern = pattern.toString();
                break;
            }
        }

        // También verificar longitud excesiva
        if (user.first_name && user.first_name.length > 50) {
            isSpam = true;
            matchedPattern = 'Nombre excesivamente largo';
        }
        if (user.last_name && user.last_name.length > 50) {
            isSpam = true;
            matchedPattern = 'Apellido excesivamente largo';
        }

        if (isSpam) {
            console.log(`\n🚫 SPAM DETECTADO:`);
            console.log(`   ID: ${user._id}`);
            console.log(`   Nombre: ${user.first_name || 'N/A'}`);
            console.log(`   Apellido: ${user.last_name || 'N/A'}`);
            console.log(`   Email: ${user.email || 'N/A'}`);
            console.log(`   Teléfono: ${user.phone || 'N/A'}`);
            console.log(`   Patrón: ${matchedPattern}`);
            console.log(`   Fecha registro: ${user.created_at || 'N/A'}`);
            
            try {
                await User.deleteOne({ _id: user._id });
                console.log(`   ✅ Usuario eliminado exitosamente`);
                totalDeleted++;
            } catch (error) {
                console.log(`   ❌ Error al eliminar: ${error.message}`);
            }
        }
    }

    // Buscar en providers
    console.log('\n📋 Buscando en tabla de providers/conductores...\n');
    
    const providers = await Provider.find({});
    console.log(`   Total providers en DB: ${providers.length}`);

    for (const provider of providers) {
        const fullName = `${provider.first_name || ''} ${provider.last_name || ''} ${provider.email || ''}`.toLowerCase();
        
        let isSpam = false;
        let matchedPattern = '';

        for (const pattern of spamPatterns) {
            if (pattern.test(fullName)) {
                isSpam = true;
                matchedPattern = pattern.toString();
                break;
            }
        }

        // También verificar longitud excesiva
        if (provider.first_name && provider.first_name.length > 50) {
            isSpam = true;
            matchedPattern = 'Nombre excesivamente largo';
        }
        if (provider.last_name && provider.last_name.length > 50) {
            isSpam = true;
            matchedPattern = 'Apellido excesivamente largo';
        }

        if (isSpam) {
            console.log(`\n🚫 SPAM DETECTADO:`);
            console.log(`   ID: ${provider._id}`);
            console.log(`   Nombre: ${provider.first_name || 'N/A'}`);
            console.log(`   Apellido: ${provider.last_name || 'N/A'}`);
            console.log(`   Email: ${provider.email || 'N/A'}`);
            console.log(`   Teléfono: ${provider.phone || 'N/A'}`);
            console.log(`   Patrón: ${matchedPattern}`);
            console.log(`   Fecha registro: ${provider.created_at || 'N/A'}`);
            
            try {
                await Provider.deleteOne({ _id: provider._id });
                console.log(`   ✅ Provider eliminado exitosamente`);
                totalDeleted++;
            } catch (error) {
                console.log(`   ❌ Error al eliminar: ${error.message}`);
            }
        }
    }

    console.log('\n' + '='.repeat(60));
    console.log(`\n📊 RESUMEN:`);
    console.log(`   Total registros spam eliminados: ${totalDeleted}`);
    console.log(`   Base de datos limpia: ${totalDeleted === 0 ? '✅ SÍ' : '✅ AHORA SÍ'}\n`);
    console.log('='.repeat(60) + '\n');

    await mongoose.connection.close();
    console.log('✅ Conexión cerrada\n');
    process.exit(0);

}).catch(error => {
    console.error('❌ Error al conectar a MongoDB:', error.message);
    process.exit(1);
});
