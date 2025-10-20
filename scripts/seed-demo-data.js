const mongoose = require('mongoose');
require('dotenv').config();

// Conectar a MongoDB
const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/joltcab';

mongoose.connect(mongoUri, {
    useNewUrlParser: true,
    useUnifiedTopology: true
});

const db = mongoose.connection;

db.on('error', console.error.bind(console, 'connection error:'));
db.once('open', async function() {
    console.log('✅ Connected to MongoDB');
    
    try {
        // Crear país si no existe
        const countriesCollection = db.collection('countries');
        const existingCountry = await countriesCollection.findOne({ country_code: 'US' });
        
        let countryId;
        if (!existingCountry) {
            const country = await countriesCollection.insertOne({
                country_name: 'United States',
                country_code: 'US',
                country_phone_code: '+1',
                currency: 'USD',
                currency_symbol: '$',
                distance_unit: 'miles',
                is_active: true,
                created_at: new Date(),
                updated_at: new Date()
            });
            countryId = country.insertedId;
            console.log('✅ País USA creado');
        } else {
            countryId = existingCountry._id;
            console.log('⚠️  País USA ya existe');
        }
        
        // Crear ciudad si no existe
        const citiesCollection = db.collection('cities');
        const existingCity = await citiesCollection.findOne({ city_name: 'New York' });
        
        let cityId;
        if (!existingCity) {
            const city = await citiesCollection.insertOne({
                city_name: 'New York',
                city_code: 'NYC',
                country_id: countryId,
                timezone: 'America/New_York',
                is_active: true,
                created_at: new Date(),
                updated_at: new Date()
            });
            cityId = city.insertedId;
            console.log('✅ Ciudad New York creada');
        } else {
            cityId = existingCity._id;
            console.log('⚠️  Ciudad New York ya existe');
        }
        
        console.log('');
        console.log('🎉 ¡Datos básicos creados!');
        console.log('');
        console.log('📝 Nota: Los errores de Morris.js en el dashboard son normales');
        console.log('   cuando no hay viajes registrados. Desaparecerán cuando');
        console.log('   comiences a usar la aplicación y se registren viajes.');
        console.log('');
        console.log('💡 Para crear datos de prueba completos (usuarios, proveedores, viajes),');
        console.log('   usa la aplicación móvil o el panel de administración.');
        
    } catch (error) {
        console.error('❌ Error:', error);
    } finally {
        await mongoose.connection.close();
        console.log('');
        console.log('👋 Conexión cerrada');
        process.exit(0);
    }
});
