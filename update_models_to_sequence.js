/**
 * Script para actualizar modelos de mongoose-auto-increment a mongoose-sequence
 * Actualiza automáticamente todos los archivos de modelo
 */

const fs = require('fs');
const path = require('path');

const modelsDir = path.join(__dirname, 'app', 'models');

// Leer todos los archivos de modelo
const modelFiles = fs.readdirSync(modelsDir).filter(file => file.endsWith('.js'));

console.log(`Encontrados ${modelFiles.length} archivos de modelo`);

let updatedCount = 0;
let skippedCount = 0;

modelFiles.forEach(file => {
    const filePath = path.join(modelsDir, file);
    let content = fs.readFileSync(filePath, 'utf8');
    let modified = false;

    // 1. Actualizar el require de autoIncrement
    if (content.includes("require('mongoose-auto-increment')")) {
        content = content.replace(
            /var autoIncrement = require\('mongoose-auto-increment'\);/g,
            "// AutoIncrement se inicializa en mongoose.js"
        );
        modified = true;
    }

    // 2. Actualizar mongoose-paginate a mongoose-paginate-v2
    if (content.includes("require('mongoose-paginate')")) {
        content = content.replace(
            /require\('mongoose-paginate'\)/g,
            "require('mongoose-paginate-v2')"
        );
        modified = true;
    }

    // 3. Actualizar el plugin de autoIncrement a mongoose-sequence
    const autoIncrementPluginRegex = /\.plugin\(autoIncrement\.plugin,\s*\{[^}]+\}\);/g;
    if (autoIncrementPluginRegex.test(content)) {
        // Extraer el nombre del modelo del final del archivo
        const modelMatch = content.match(/module\.exports\s*=\s*mongoose\.model\(['"](\w+)['"]/);
        if (modelMatch) {
            const modelName = modelMatch[1];
            
            // Reemplazar el plugin
            content = content.replace(
                autoIncrementPluginRegex,
                `// AutoIncrement plugin se aplica automáticamente en mongoose.js para el campo unique_id`
            );
            
            // Agregar comentario sobre mongoose-sequence si no existe
            if (!content.includes('mongoose-sequence')) {
                const pluginSection = content.match(/(\/\/ AutoIncrement plugin[^\n]*\n)/);
                if (pluginSection) {
                    content = content.replace(
                        pluginSection[0],
                        `${pluginSection[0]}// Nota: mongoose-sequence se inicializa globalmente en config/mongoose.js\n`
                    );
                }
            }
            
            modified = true;
        }
    }

    // 4. Guardar el archivo si fue modificado
    if (modified) {
        fs.writeFileSync(filePath, content, 'utf8');
        console.log(`✓ Actualizado: ${file}`);
        updatedCount++;
    } else {
        console.log(`- Sin cambios: ${file}`);
        skippedCount++;
    }
});

console.log('\n=== Resumen ===');
console.log(`Archivos actualizados: ${updatedCount}`);
console.log(`Archivos sin cambios: ${skippedCount}`);
console.log(`Total procesados: ${modelFiles.length}`);
console.log('\nNota: Revisa manualmente los modelos para asegurar que el campo unique_id esté definido correctamente.');
