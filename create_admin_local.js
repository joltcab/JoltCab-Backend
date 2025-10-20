const mongoose = require('mongoose');
const crypto = require('crypto');

mongoose.connect('mongodb://localhost:27017/joltcab', {
    useNewUrlParser: true,
    useUnifiedTopology: true
});

const db = mongoose.connection;

db.on('error', console.error.bind(console, 'connection error:'));
db.once('open', async function() {
    console.log('Connected to MongoDB');
    
    try {
        const adminsCollection = db.collection('admins');
        
        // Eliminar admin existente
        await adminsCollection.deleteMany({ email: 'admin@joltcab.net' });
        
        // Crear hash MD5 de la contraseña
        const hash = crypto.createHash('md5').update('@Odg4383@').digest('hex');
        
        const admin = {
            username: 'admin',
            email: 'admin@joltcab.net',
            password: hash,
            token: '',
            type: 1,
            url_array: [],
            created_at: new Date(),
            updated_at: new Date()
        };
        
        await adminsCollection.insertOne(admin);
        console.log('✅ Admin created!');
        console.log('   Email: admin@joltcab.net');
        console.log('   Password: @Odg4383@');
        
    } catch (error) {
        console.error('❌ Error:', error);
    } finally {
        await mongoose.connection.close();
        process.exit(0);
    }
});
