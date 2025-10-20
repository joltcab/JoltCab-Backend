/**
 * Script para resetear la contraseña del administrador
 * Uso: node scripts/reset-admin-password.js
 */

var mongoose = require('mongoose');
var crypto = require('crypto');

// Configuración
var DB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/joltcab';
var NEW_PASSWORD = 'admin123';  // Cambia esto a la contraseña que quieras

console.log('=================================');
console.log('Reset Admin Password Script');
console.log('=================================');
console.log('Database:', DB_URI);
console.log('New Password:', NEW_PASSWORD);
console.log('=================================\n');

// Conectar a MongoDB
mongoose.connect(DB_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true
});

// Definir schema de Admin
var AdminSchema = new mongoose.Schema({
    email: String,
    password: String,
    first_name: String,
    last_name: String,
    phone: String,
    country_phone_code: String
});

var Admin = mongoose.model('admin', AdminSchema);

mongoose.connection.on('connected', function () {
    console.log('✓ Connected to MongoDB\n');
    
    // Buscar el admin
    Admin.findOne({}).then(function(admin) {
        if (!admin) {
            console.log('✗ No admin found in database');
            console.log('Creating new admin...\n');
            
            // Crear nuevo admin
            var newAdmin = new Admin({
                email: 'admin@joltcab.com',
                password: crypto.createHash('md5').update(NEW_PASSWORD).digest("hex"),
                first_name: 'Admin',
                last_name: 'JoltCab',
                phone: '1234567890',
                country_phone_code: '+1'
            });
            
            return newAdmin.save();
        } else {
            console.log('✓ Admin found:', admin.email);
            console.log('Updating password...\n');
            
            // Actualizar contraseña
            admin.password = crypto.createHash('md5').update(NEW_PASSWORD).digest("hex");
            return admin.save();
        }
    }).then(function(admin) {
        console.log('=================================');
        console.log('✓ SUCCESS!');
        console.log('=================================');
        console.log('Email:', admin.email);
        console.log('Password:', NEW_PASSWORD);
        console.log('=================================\n');
        console.log('You can now login to admin panel with these credentials.\n');
        
        process.exit(0);
    }).catch(function(err) {
        console.error('✗ Error:', err);
        process.exit(1);
    });
});

mongoose.connection.on('error', function (err) {
    console.error('✗ MongoDB connection error:', err);
    process.exit(1);
});
