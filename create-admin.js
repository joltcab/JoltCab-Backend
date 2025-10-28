require('dotenv').config();
const mongoose = require('mongoose');

console.log('🔗 Conectando a MongoDB...');
console.log('URI:', process.env.MONGODB_URI ? 'Configurado' : 'NO CONFIGURADO');

// Conectar a MongoDB
mongoose.connect(process.env.MONGODB_URI)
  .then(() => {
    console.log('✅ Conectado a MongoDB\n');
    return checkOrCreateAdmin();
  })
  .catch(err => {
    console.error('❌ Error conectando a MongoDB:', err.message);
    process.exit(1);
  });

// Cargar el modelo de admin
require('./app/models/admin');
const Admin = mongoose.model('admin');

async function checkOrCreateAdmin() {
  try {
    console.log('🔍 Buscando administradores...\n');
    
    const admins = await Admin.find({});
    
    if (admins.length === 0) {
      console.log('❌ No hay administradores. Creando uno de prueba...\n');
      
      const newAdmin = new Admin({
        email: 'admin@joltcab.com',
        password: 'admin123',  // El modelo debería hashear esto automáticamente
        name: 'Admin',
        first_name: 'Admin',
        last_name: 'JoltCab',
        type: 'admin',
        is_approved: true,
        is_email_verified: true
      });
      
      await newAdmin.save();
      
      console.log('✅ Admin creado exitosamente!');
      console.log('📧 Email: admin@joltcab.com');
      console.log('🔑 Password: admin123');
      console.log('\n⚠️  IMPORTANTE: Cambia esta contraseña después del primer login!\n');
    } else {
      console.log(`✅ Se encontraron ${admins.length} administrador(es):\n`);
      
      admins.forEach((admin, index) => {
        console.log(`${index + 1}. Email: ${admin.email}`);
        console.log(`   Nombre: ${admin.name || (admin.first_name + ' ' + admin.last_name) || 'N/A'}`);
        console.log(`   ID: ${admin._id}`);
        console.log('');
      });
      
      console.log('💡 Usa uno de estos emails para hacer login.');
      console.log('   Si no recuerdas la contraseña, necesitas resetearla.\n');
    }
    
    mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error);
    mongoose.connection.close();
    process.exit(1);
  }
}
