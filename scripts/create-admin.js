/**
 * Script para crear un usuario administrador
 * Uso: node scripts/create-admin.js
 */

const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
require('dotenv').config();

// Conectar a MongoDB
const mongoUrl = process.env.MONGODB_URI || process.env.MONGO_URL || 'mongodb://localhost:27017/joltcab';

mongoose.connect(mongoUrl, {
  useNewUrlParser: true,
  useUnifiedTopology: true
}).then(() => {
  console.log('✅ Conectado a MongoDB');
}).catch(err => {
  console.error('❌ Error conectando a MongoDB:', err);
  process.exit(1);
});

// Importar modelo Admin
const Admin = require('../app/models/admin');

async function createAdmin() {
  try {
    // Datos del admin
    const adminData = {
      email: 'admin@joltcab.com',
      password: 'Admin123!',
      name: 'Super Admin',
      type: 'super_admin',
      is_active: true,
      created_at: new Date(),
      updated_at: new Date()
    };

    // Verificar si ya existe
    const existingAdmin = await Admin.findOne({ email: adminData.email });
    
    if (existingAdmin) {
      console.log('⚠️  El admin ya existe');
      console.log('📧 Email:', adminData.email);
      console.log('🔑 Password: Admin123!');
      process.exit(0);
    }

    // Hash de la contraseña
    const salt = await bcrypt.genSalt(10);
    adminData.password = await bcrypt.hash(adminData.password, salt);

    // Crear admin
    const admin = new Admin(adminData);
    await admin.save();

    console.log('✅ Admin creado exitosamente!');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('📧 Email: admin@joltcab.com');
    console.log('🔑 Password: Admin123!');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('');
    console.log('🌐 Accede al admin panel:');
    console.log('   Frontend Base44: http://localhost:5173/admin');
    console.log('   Dashboard Original: http://localhost:5001/admin');
    console.log('');
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Error creando admin:', error);
    process.exit(1);
  }
}

// Ejecutar
createAdmin();
