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

async function createAdmin() {
  try {
    const email = 'admin@joltcab.com';
    const password = 'Admin123!';
    
    // Buscar o crear admin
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
    
    // Hash MD5 (como usa Base44)
    const hashedPassword = crypto
      .createHash('md5')
      .update(password)
      .digest('hex');
    
    admin.password = hashedPassword;
    admin.updated_at = new Date();
    
    await admin.save();
    
    console.log('✅ Admin creado/actualizado exitosamente!');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('📧 Email: admin@joltcab.com');
    console.log('🔑 Password: Admin123!');
    console.log('🔐 Hash (MD5):', hashedPassword);
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    
    // Verificar
    const testHash = crypto.createHash('md5').update(password).digest('hex');
    console.log('✅ Verificación:', testHash === admin.password ? 'OK ✓' : 'ERROR ✗');
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  }
}

createAdmin();
