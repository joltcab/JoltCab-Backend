const mongoose = require('mongoose');

// Conectar a MongoDB
mongoose.connect('mongodb://localhost:27017/joltcab', {
    useNewUrlParser: true,
    useUnifiedTopology: true
});

const db = mongoose.connection;

db.on('error', console.error.bind(console, 'connection error:'));
db.once('open', async function() {
    console.log('Connected to MongoDB');
    
    try {
        // Crear configuración inicial
        const settingsCollection = db.collection('settings');
        
        const initialSettings = {
            web_app_google_key: 'YOUR_GOOGLE_MAPS_API_KEY',
            server_key: 'YOUR_SERVER_KEY',
            stripe_publishable_key: 'YOUR_STRIPE_KEY',
            stripe_secret_key: 'YOUR_STRIPE_SECRET',
            twilio_account_sid: 'YOUR_TWILIO_SID',
            twilio_auth_token: 'YOUR_TWILIO_TOKEN',
            twilio_phone_number: 'YOUR_TWILIO_PHONE',
            application_name: 'JoltCab',
            currency: 'USD',
            currency_symbol: '$',
            distance_unit: 'km',
            timezone: 'America/New_York',
            admin_email: 'admin@joltcab.com',
            support_email: 'support@joltcab.com',
            phone_number_length: 10,
            phone_number_min_length: 8,
            is_referral: true,
            is_promo_code: true,
            is_wallet_enable: true,
            is_schedule_ride: true,
            default_country_code: '+1',
            created_at: new Date(),
            updated_at: new Date()
        };
        
        const existingSettings = await settingsCollection.findOne({});
        
        if (!existingSettings) {
            await settingsCollection.insertOne(initialSettings);
            console.log('✅ Settings created');
        } else {
            console.log('⚠️  Settings already exist');
        }
        
        // Crear país inicial (USA)
        const countriesCollection = db.collection('countries');
        
        const usaCountry = {
            country_name: 'United States',
            country_code: 'US',
            country_phone_code: '+1',
            currency: 'USD',
            currency_symbol: '$',
            distance_unit: 'miles',
            is_active: true,
            created_at: new Date(),
            updated_at: new Date()
        };
        
        const existingCountry = await countriesCollection.findOne({ country_code: 'US' });
        
        if (!existingCountry) {
            await countriesCollection.insertOne(usaCountry);
            console.log('✅ USA country created');
        } else {
            console.log('⚠️  USA country already exists');
        }
        
        // Crear admin inicial
        const adminsCollection = db.collection('admins');
        const bcrypt = require('bcryptjs');
        
        const adminPassword = await bcrypt.hash('admin123', 10);
        
        const initialAdmin = {
            name: 'Admin',
            email: 'admin@joltcab.com',
            password: adminPassword,
            phone: '+1234567890',
            type: 1, // Super admin
            is_active: true,
            created_at: new Date(),
            updated_at: new Date()
        };
        
        const existingAdmin = await adminsCollection.findOne({ email: 'admin@joltcab.com' });
        
        if (!existingAdmin) {
            await adminsCollection.insertOne(initialAdmin);
            console.log('✅ Admin user created');
            console.log('   Email: admin@joltcab.com');
            console.log('   Password: admin123');
        } else {
            console.log('⚠️  Admin user already exists');
        }
        
        console.log('\n✅ Database initialization completed!');
        console.log('\nYou can now access:');
        console.log('- Admin Panel: http://localhost:5001/admin');
        console.log('- Email: admin@joltcab.com');
        console.log('- Password: admin123');
        
    } catch (error) {
        console.error('❌ Error:', error);
    } finally {
        await mongoose.connection.close();
        console.log('\nDatabase connection closed');
        process.exit(0);
    }
});
