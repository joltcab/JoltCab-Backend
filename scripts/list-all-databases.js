// Script para listar todas las bases de datos y sus colecciones
const { MongoClient } = require('mongodb');

const mongoURI = 'mongodb://localhost:27017';

async function listAllDatabases() {
  const client = new MongoClient(mongoURI);
  
  try {
    await client.connect();
    console.log('✅ Conectado a MongoDB\n');
    
    // Listar todas las bases de datos
    const adminDb = client.db().admin();
    const { databases } = await adminDb.listDatabases();
    
    console.log('🗄️  BASES DE DATOS DISPONIBLES:\n');
    console.log('='.repeat(70));
    
    for (const dbInfo of databases) {
      const dbName = dbInfo.name;
      
      // Ignorar bases de datos del sistema
      if (['admin', 'config', 'local'].includes(dbName)) {
        console.log(`\n📁 ${dbName} (sistema) - ${(dbInfo.sizeOnDisk / 1024 / 1024).toFixed(2)} MB`);
        continue;
      }
      
      console.log(`\n📁 ${dbName} - ${(dbInfo.sizeOnDisk / 1024 / 1024).toFixed(2)} MB`);
      console.log('-'.repeat(70));
      
      // Obtener colecciones de esta base de datos
      const db = client.db(dbName);
      const collections = await db.listCollections().toArray();
      
      if (collections.length === 0) {
        console.log('   ⚠️  Sin colecciones');
      } else {
        console.log(`   📦 Colecciones (${collections.length}):\n`);
        
        for (const collection of collections) {
          const collName = collection.name;
          const count = await db.collection(collName).countDocuments();
          const stats = await db.collection(collName).stats();
          const size = (stats.size / 1024).toFixed(2);
          
          console.log(`   ${count > 0 ? '✅' : '⚪'} ${collName.padEnd(30)} ${count.toString().padStart(6)} docs   ${size.padStart(8)} KB`);
        }
      }
    }
    
    console.log('\n' + '='.repeat(70));
    console.log(`\nTotal: ${databases.length} bases de datos\n`);
    
  } catch (err) {
    console.error('❌ Error:', err.message);
  } finally {
    await client.close();
    console.log('✅ Conexión cerrada');
  }
}

listAllDatabases();
