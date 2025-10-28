require('dotenv').config();
const mongoose = require('mongoose');

mongoose.connect(process.env.MONGODB_URI)
  .then(() => {
    console.log('✅ Conectado a MongoDB\n');
    return resetPassword();
  })
  .catch(err => {
    console.error('❌ Error:', err.message);
    process.exit(1);
  });

require('./app/models/admin');
const Admin = mongoose.model('admin');
const bcrypt = require('bcryptjs');

async function resetPassword() {
  try {
    const email = 'admin@joltcab.com';
    const newPassword = 'admin123';
    
    const admin = await Admin.findOne({ email: email });
    
    if (!admin) {
      console.log('❌ Admin no encontrado');
      process.exit(1);
    }
    
    // Hashear password manualmente
    const hashedPassword = await bcrypt.hash(newPassword, 10);
    admin.password = hashedPassword;
    await admin.save();
    
    console.log('✅ Contraseña reseteada exitosamente!');
    console.log('📧 Email:', email);
    console.log('🔑 Nueva contraseña:', newPassword);
    console.log('\n💡 Ahora puedes hacer login con estas credenciales.\n');
    
    mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error);
    mongoose.connection.close();
    process.exit(1);
  }
}
