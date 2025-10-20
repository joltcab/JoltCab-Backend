/**
 * Script para actualizar modelos de mongoose-auto-increment a mongoose-sequence
 * Versión mejorada que maneja correctamente la estructura de los archivos
 */

const fs = require('fs');
const path = require('path');

const modelsDir = path.join(__dirname, 'app', 'models');
const modelFiles = fs.readdirSync(modelsDir).filter(file => file.endsWith('.js'));

console.log(`Procesando ${modelFiles.length} archivos de modelo\n`);

let updatedCount = 0;

modelFiles.forEach(file => {
    const filePath = path.join(modelsDir, file);
    let content = fs.readFileSync(filePath, 'utf8');
    let modified = false;

    // 1. Actualizar require de mongoose-auto-increment
    if (content.includes("require('mongoose-auto-increment')")) {
        content = content.replace(
            /var autoIncrement = require\('mongoose-auto-increment'\);/g,
            "// mongoose-sequence se inicializa globalmente en config/mongoose.js"
        );
        modified = true;
    }

    // 2. Actualizar mongoose-paginate a mongoose-paginate-v2
    if (content.includes("require('mongoose-paginate')") && !content.includes("mongoose-paginate-v2")) {
        content = content.replace(
            /require\('mongoose-paginate'\)/g,
            "require('mongoose-paginate-v2')"
        );
        modified = true;
    }

    // 3. Reemplazar autoIncrement.plugin con mongoose-sequence
    const autoIncrementRegex = /(\w+)\.plugin\(autoIncrement\.plugin,\s*\{[^}]+\}\);/g;
    const matches = content.match(autoIncrementRegex);
    
    if (matches) {
        matches.forEach(match => {
            // Extraer el nombre de la variable del esquema
            const schemaVarMatch = match.match(/(\w+)\.plugin/);
            if (schemaVarMatch) {
                const schemaVar = schemaVarMatch[1];
                
                // Extraer el nombre del modelo del module.exports
                const modelMatch = content.match(/mongoose\.model\(['"](\w+)['"]/);
                const modelName = modelMatch ? modelMatch[1].toLowerCase() : schemaVar.toLowerCase();
                
                // Crear el nuevo código del plugin
                const newPlugin = `// Aplicar autoincrement para unique_id usando mongoose-sequence
if (typeof global.AutoIncrement !== 'undefined') {
    ${schemaVar}.plugin(global.AutoIncrement, { id: '${modelName}_seq', inc_field: 'unique_id' });
}`;
                
                content = content.replace(match, newPlugin);
                modified = true;
            }
        });
    }

    if (modified) {
        fs.writeFileSync(filePath, content, 'utf8');
        console.log(`✓ Actualizado: ${file}`);
        updatedCount++;
    } else {
        console.log(`- Sin cambios: ${file}`);
    }
});

console.log(`\n=== Resumen ===`);
console.log(`Archivos actualizados: ${updatedCount}`);
console.log(`Total procesados: ${modelFiles.length}`);
