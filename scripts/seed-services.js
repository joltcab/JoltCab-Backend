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
        const typesCollection = db.collection('types');
        
        // Verificar si ya existen servicios
        const existingTypes = await typesCollection.countDocuments();
        
        if (existingTypes > 0) {
            console.log(`⚠️  Ya existen ${existingTypes} servicios en la base de datos`);
            console.log('¿Deseas eliminarlos y crear nuevos? (Ctrl+C para cancelar)');
            await new Promise(resolve => setTimeout(resolve, 3000));
            await typesCollection.deleteMany({});
            console.log('🗑️  Servicios anteriores eliminados');
        }
        
        // Servicios de JoltCab
        const services = [
            {
                typename: 'JoltCab Economy',
                description: 'Servicio económico y confiable para viajes diarios',
                type_image_url: 'default.png',
                map_pin_image_url: 'default.png',
                service_type: 1,
                priority: 1,
                is_business: 1,
                is_default_selected: true,
                created_at: new Date(),
                updated_at: new Date()
            },
            {
                typename: 'JoltCab Comfort',
                description: 'Viaja con más comodidad y espacio',
                type_image_url: 'default.png',
                map_pin_image_url: 'default.png',
                service_type: 2,
                priority: 2,
                is_business: 1,
                is_default_selected: false,
                created_at: new Date(),
                updated_at: new Date()
            },
            {
                typename: 'JoltCab XL',
                description: 'Vehículos grandes para grupos de hasta 6 personas',
                type_image_url: 'default.png',
                map_pin_image_url: 'default.png',
                service_type: 3,
                priority: 3,
                is_business: 1,
                is_default_selected: false,
                created_at: new Date(),
                updated_at: new Date()
            },
            {
                typename: 'JoltCab Premium',
                description: 'Servicio premium con vehículos de lujo',
                type_image_url: 'default.png',
                map_pin_image_url: 'default.png',
                service_type: 4,
                priority: 4,
                is_business: 1,
                is_default_selected: false,
                created_at: new Date(),
                updated_at: new Date()
            },
            {
                typename: 'JoltCab Green',
                description: 'Vehículos eléctricos o híbridos eco-friendly',
                type_image_url: 'default.png',
                map_pin_image_url: 'default.png',
                service_type: 5,
                priority: 5,
                is_business: 1,
                is_default_selected: false,
                created_at: new Date(),
                updated_at: new Date()
            },
            {
                typename: 'JoltCab Delivery',
                description: 'Servicio de entrega de paquetes y documentos',
                type_image_url: 'default.png',
                map_pin_image_url: 'default.png',
                service_type: 6,
                priority: 6,
                is_business: 1,
                is_default_selected: false,
                created_at: new Date(),
                updated_at: new Date()
            }
        ];
        
        // Insertar servicios
        const result = await typesCollection.insertMany(services);
        
        console.log('');
        console.log('🎉 ¡Servicios creados exitosamente!');
        console.log('');
        console.log('📊 Servicios agregados:');
        services.forEach((service, index) => {
            console.log(`   ${index + 1}. ${service.typename} - ${service.description}`);
        });
        console.log('');
        console.log(`✅ Total: ${result.insertedCount} servicios creados`);
        
    } catch (error) {
        console.error('❌ Error:', error);
    } finally {
        await mongoose.connection.close();
        console.log('');
        console.log('👋 Conexión cerrada');
        process.exit(0);
    }
});
