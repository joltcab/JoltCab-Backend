require('dotenv').config();
const mongoose = require('mongoose');

// Conectar a MongoDB
mongoose.connect(process.env.MONGODB_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true
});

// Cargar el modelo de admin
require('./app/models/admin');
const Admin = mongoose.model('admin');

async function listAdmins() {
  try {
    console.log('🔍 Buscando administradores...\n');
    
    const admins = await Admin.find({}).select('email name first_name last_name type is_approved');
    
    if (admins.length === 0) {
      console.log('❌ No se encontraron administradores en la base de datos.');
      console.log('\n💡 Necesitas crear un admin primero.');
    } else {
      console.log(`✅ Se encontraron ${admins.length} administrador(es):\n`);
      
      admins.forEach((admin, index) => {
        console.log(`${index + 1}. Email: ${admin.email}`);
        console.log(`   Nombre: ${admin.name || admin.first_name + ' ' + admin.last_name || 'N/A'}`);
        console.log(`   Tipo: ${admin.type || 'admin'}`);
        console.log(`   Aprobado: ${admin.is_approved ? 'Sí' : 'No'}`);
        console.log(`   ID: ${admin._id}`);
        console.log('');
      });
      
      console.log('📝 NOTA: Las contraseñas están hasheadas y no se pueden ver.');
      console.log('   Si no recuerdas la contraseña, necesitas resetearla.\n');
    }
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  }
}

listAdmins();
