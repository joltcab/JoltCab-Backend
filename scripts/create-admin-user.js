/**
 * Script para crear usuario admin en MongoDB
 * Usuario: admin@joltcab.com
 * Password: @Odg4383@
 */

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

// Conectar a MongoDB Atlas
const MONGODB_URI = 'mongodb+srv://joltcab_db_user:SuzSN7rkZHjxifEh@cluster0.uqceuhy.mongodb.net/joltcab?retryWrites=true&w=majority';

// Schema del usuario
const userSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  name: { type: String, required: true },
  role: { type: String, default: 'admin' },
  isActive: { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
}, { collection: 'users' });

const User = mongoose.model('User', userSchema);

async function createAdminUser() {
  try {
    console.log('🔗 Conectando a MongoDB Atlas...');
    await mongoose.connect(MONGODB_URI);
    console.log('✅ Conectado a MongoDB Atlas');

    // Verificar si el usuario ya existe
    const existingUser = await User.findOne({ email: 'admin@joltcab.com' });
    
    if (existingUser) {
      console.log('⚠️  Usuario admin@joltcab.com ya existe');
      console.log('🔄 Actualizando contraseña...');
      
      // Hash de la nueva contraseña
      const hashedPassword = await bcrypt.hash('@Odg4383@', 10);
      
      // Actualizar usuario existente
      existingUser.password = hashedPassword;
      existingUser.name = existingUser.name || 'Admin JoltCab';
      existingUser.role = 'admin';
      existingUser.isActive = true;
      existingUser.updatedAt = new Date();
      
      await existingUser.save();
      console.log('✅ Contraseña actualizada exitosamente');
    } else {
      console.log('➕ Creando nuevo usuario admin...');
      
      // Hash de la contraseña
      const hashedPassword = await bcrypt.hash('@Odg4383@', 10);
      
      // Crear nuevo usuario
      const newUser = new User({
        email: 'admin@joltcab.com',
        password: hashedPassword,
        name: 'Admin JoltCab',
        role: 'admin',
        isActive: true
      });
      
      await newUser.save();
      console.log('✅ Usuario admin creado exitosamente');
    }

    console.log('\n📋 Credenciales:');
    console.log('   Email: admin@joltcab.com');
    console.log('   Password: @Odg4383@');
    console.log('   Role: admin');
    
    console.log('\n🎉 ¡Listo! Ahora puedes iniciar sesión con estas credenciales.');

  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  } finally {
    await mongoose.disconnect();
    console.log('\n🔌 Desconectado de MongoDB');
    process.exit(0);
  }
}

// Ejecutar
createAdminUser();
