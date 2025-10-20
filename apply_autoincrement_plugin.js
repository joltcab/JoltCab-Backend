/**
 * Script para aplicar el plugin de autoincrement a modelos con unique_id
 * Cada modelo necesita un ID único para el contador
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
    
    // Solo procesar archivos que tienen unique_id en el esquema
    if (!content.includes('unique_id:')) {
        return;
    }
    
    // Extraer el nombre del modelo
    const modelMatch = content.match(/module\.exports\s*=\s*mongoose\.model\(['"](\w+)['"]/);
    if (!modelMatch) {
        console.log(`⚠ No se pudo extraer nombre del modelo: ${file}`);
        return;
    }
    
    const modelName = modelMatch[1];
    const schemaVarMatch = content.match(/var\s+(\w+)\s*=\s*new\s+Schema\(/);
    if (!schemaVarMatch) {
        console.log(`⚠ No se pudo extraer variable del esquema: ${file}`);
        return;
    }
    
    const schemaVar = schemaVarMatch[1];
    
    // Verificar si ya tiene el plugin aplicado
    if (content.includes('global.AutoIncrement') || content.includes('.plugin(AutoIncrement')) {
        console.log(`- Ya tiene plugin: ${file}`);
        return;
    }
    
    // Buscar la línea antes de module.exports
    const exportLine = content.indexOf('module.exports');
    if (exportLine === -1) {
        console.log(`⚠ No se encontró module.exports: ${file}`);
        return;
    }
    
    // Insertar el plugin antes de module.exports
    const pluginCode = `\n// Aplicar autoincrement para unique_id\nif (typeof global.AutoIncrement !== 'undefined') {\n    ${schemaVar}.plugin(global.AutoIncrement, { id: '${modelName.toLowerCase()}_unique_id', inc_field: 'unique_id' });\n}\n\n`;
    
    const beforeExport = content.substring(0, exportLine);
    const afterExport = content.substring(exportLine);
    
    content = beforeExport + pluginCode + afterExport;
    
    fs.writeFileSync(filePath, content, 'utf8');
    console.log(`✓ Actualizado: ${file} (modelo: ${modelName})`);
    updatedCount++;
});

console.log(`\n=== Resumen ===`);
console.log(`Modelos actualizados: ${updatedCount}`);
console.log(`\nNota: Los modelos ahora usan global.AutoIncrement con IDs únicos por modelo.`);
