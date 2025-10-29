const mongoose = require('mongoose');
const crypto = require('crypto');
require('dotenv').config();

const mongoUrl = process.env.MONGODB_URI || process.env.MONGO_URL || 'mongodb://localhost:27017/joltcab';

mongoose.connect(mongoUrl, {
  useNewUrlParser: true,
  useUnifiedTopology: true
}).then(() => {
  console.log('✅ Conectado a MongoDB');
}).catch(err => {
  console.error('❌ Error:', err);
  process.exit(1);
});

const Admin = require('../app/models/admin');

async function resetPassword() {
  try {
    const email = 'admin@joltcab.com';
    const newPassword = 'Admin123!';
    
    // Buscar admin
    let admin = await Admin.findOne({ email });
    
    if (!admin) {
      console.log('⚠️  Admin no existe, creando...');
      admin = new Admin({
        email,
        username: 'admin',
        first_name: 'Super',
        last_name: 'Admin',
        type: 1, // super admin
        is_active: true,
        is_email_verified: true,
        created_at: new Date()
      });
    }
    
    // Hash SHA-256 (compatible con Base44)
    const hashedPassword = crypto
      .createHash('sha256')
      .update(newPassword)
      .digest('hex');
    
    admin.password = hashedPassword;
    admin.updated_at = new Date();
    
    await admin.save();
    
    console.log('✅ Password actualizado exitosamente!');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('📧 Email: admin@joltcab.com');
    console.log('🔑 Password: Admin123!');
    console.log('🔐 Hash (SHA-256):', hashedPassword.substring(0, 20) + '...');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    
    // Verificar
    const testHash = crypto.createHash('sha256').update(newPassword).digest('hex');
    console.log('✅ Verificación:', testHash === admin.password ? 'OK' : 'ERROR');
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  }
}

resetPassword();
