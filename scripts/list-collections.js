// Script para listar todas las colecciones de MongoDB
const mongoose = require('mongoose');

// Conectar a MongoDB
const mongoURI = process.env.MONGO_URI || 'mongodb://localhost:27017/joltcab';

mongoose.connect(mongoURI, {
  useNewUrlParser: true,
  useUnifiedTopology: true
})
.then(async () => {
  console.log('✅ Conectado a MongoDB\n');
  
  // Obtener todas las colecciones
  const collections = await mongoose.connection.db.listCollections().toArray();
  
  console.log('📦 COLECCIONES EN LA BASE DE DATOS:\n');
  console.log('='.repeat(50));
  
  if (collections.length === 0) {
    console.log('⚠️  No hay colecciones en la base de datos');
  } else {
    collections.forEach((collection, index) => {
      console.log(`${index + 1}. ${collection.name}`);
    });
    
    console.log('='.repeat(50));
    console.log(`\nTotal: ${collections.length} colecciones\n`);
    
    // Contar documentos en cada colección
    console.log('📊 DOCUMENTOS POR COLECCIÓN:\n');
    console.log('='.repeat(50));
    
    for (const collection of collections) {
      const count = await mongoose.connection.db.collection(collection.name).countDocuments();
      console.log(`${collection.name}: ${count} documentos`);
    }
    
    console.log('='.repeat(50));
  }
  
  await mongoose.connection.close();
  console.log('\n✅ Conexión cerrada');
  process.exit(0);
})
.catch(err => {
  console.error('❌ Error conectando a MongoDB:', err.message);
  process.exit(1);
});
