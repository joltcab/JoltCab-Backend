/**
 * Script para actualizar el tipo de login del admin
 * Uso: node scripts/update-admin-login-type.js <email> <login_by>
 * Ejemplo: node scripts/update-admin-login-type.js admin@joltcab.com google
 */

var mongoose = require('mongoose');

// Configuración
var DB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/joltcab';

// Obtener argumentos
var adminEmail = process.argv[2];
var loginBy = process.argv[3] || 'google';

if (!adminEmail) {
    console.error('❌ Error: Debes proporcionar el email del admin');
    console.log('\nUso: node scripts/update-admin-login-type.js <email> <login_by>');
    console.log('Ejemplo: node scripts/update-admin-login-type.js admin@joltcab.com google');
    process.exit(1);
}

if (!['manual', 'google', 'facebook', 'apple'].includes(loginBy)) {
    console.error('❌ Error: login_by debe ser: manual, google, facebook o apple');
    process.exit(1);
}

console.log('=================================');
console.log('Update Admin Login Type Script');
console.log('=================================');
console.log('Database:', DB_URI);
console.log('Admin Email:', adminEmail);
console.log('Login Type:', loginBy);
console.log('=================================\n');

// Conectar a MongoDB
mongoose.connect(DB_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true
});

// Definir schema de Admin
var AdminSchema = new mongoose.Schema({
    email: String,
    login_by: String,
    social_unique_id: String,
    first_name: String,
    last_name: String
});

var Admin = mongoose.model('admin', AdminSchema);

mongoose.connection.on('connected', function () {
    console.log('✓ Connected to MongoDB\n');
    
    // Buscar el admin por email
    Admin.findOne({ email: adminEmail }).then(function(admin) {
        if (!admin) {
            console.log('✗ Admin not found with email:', adminEmail);
            process.exit(1);
        }
        
        console.log('✓ Admin found:', admin.email);
        console.log('Current login_by:', admin.login_by || 'manual (default)');
        console.log('\nUpdating to:', loginBy, '\n');
        
        // Actualizar login_by
        admin.login_by = loginBy;
        
        // Si es manual, limpiar social_unique_id
        if (loginBy === 'manual') {
            admin.social_unique_id = '';
        }
        
        return admin.save();
    }).then(function(admin) {
        console.log('=================================');
        console.log('✓ SUCCESS!');
        console.log('=================================');
        console.log('Email:', admin.email);
        console.log('Login Type:', admin.login_by);
        console.log('=================================\n');
        
        if (loginBy === 'manual') {
            console.log('✓ Admin can now change password in profile');
        } else {
            console.log('✓ Password change section will be hidden in profile');
            console.log('✓ Password is managed by', loginBy.charAt(0).toUpperCase() + loginBy.slice(1));
        }
        
        console.log('\n');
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
