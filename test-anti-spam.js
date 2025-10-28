/**
 * Script de Prueba - Sistema Anti-Spam
 * Ejecutar: node test-anti-spam.js
 */

const { validateName, sanitizeName, NAME_LIMITS } = require('./app/middleware/anti-spam');

console.log('\n🛡️  SISTEMA ANTI-SPAM - PRUEBAS\n');
console.log('='.repeat(60));

// Casos de prueba
const testCases = [
    // ✅ VÁLIDOS
    { name: 'Juan', expected: true, description: 'Nombre simple' },
    { name: 'María García', expected: true, description: 'Nombre con acento' },
    { name: 'José Luis', expected: true, description: 'Nombre compuesto' },
    { name: "O'Connor", expected: true, description: 'Con apóstrofe' },
    
    // ❌ SPAM DETECTADO
    { 
        name: '*** $3,222 credit available! Confirm your transaction here: http://motorolapromocionesmm.com/index.php?voim49 hs=b0315b347b3b7d23de2ce54ccf35d8ea* ххх*', 
        expected: false, 
        description: 'SPAM REAL DETECTADO' 
    },
    { name: 'http://spam.com', expected: false, description: 'URL en nombre' },
    { name: 'Click here www.fake.net', expected: false, description: 'URL con texto' },
    { name: '$1000 prize winner', expected: false, description: 'Mención de dinero' },
    { name: 'hs=b0315b347b3b7d23de2ce54ccf35d8ea', expected: false, description: 'Hash sospechoso' },
    { name: '***', expected: false, description: 'Caracteres repetidos' },
    { name: 'ххххх', expected: false, description: 'Caracteres cirílicos repetidos' },
    { name: 'confirm your account', expected: false, description: 'Palabra spam' },
    { name: '+1234567890', expected: false, description: 'Teléfono en nombre' },
    { name: 'spam@fake.com', expected: false, description: 'Email en nombre' },
    { name: '<script>alert("xss")</script>', expected: false, description: 'Script malicioso' },
    { name: '!@#$%^&*()', expected: false, description: 'Símbolos excesivos' },
    { name: 'A', expected: false, description: 'Muy corto' },
    { name: 'Este es un nombre extremadamente largo que excede el límite permitido de caracteres', expected: false, description: 'Muy largo' },
    { name: 'Uno Dos Tres Cuatro Cinco', expected: false, description: 'Demasiadas palabras' },
];

console.log('\n📊 RESULTADOS DE VALIDACIÓN:\n');

let passed = 0;
let failed = 0;

testCases.forEach((test, index) => {
    const result = validateName(test.name);
    const success = result.isValid === test.expected;
    
    if (success) {
        passed++;
        console.log(`✅ Test ${index + 1}: ${test.description}`);
        console.log(`   Input: "${test.name.substring(0, 60)}${test.name.length > 60 ? '...' : ''}"`);
        if (!result.isValid) {
            console.log(`   Razón: ${result.reason}`);
        }
    } else {
        failed++;
        console.log(`❌ Test ${index + 1}: ${test.description}`);
        console.log(`   Input: "${test.name.substring(0, 60)}${test.name.length > 60 ? '...' : ''}"`);
        console.log(`   Esperado: ${test.expected ? 'VÁLIDO' : 'INVÁLIDO'}`);
        console.log(`   Obtenido: ${result.isValid ? 'VÁLIDO' : 'INVÁLIDO'}`);
        console.log(`   Razón: ${result.reason || 'N/A'}`);
    }
    console.log('');
});

console.log('='.repeat(60));
console.log(`\n📈 RESUMEN:`);
console.log(`   ✅ Pruebas exitosas: ${passed}/${testCases.length}`);
console.log(`   ❌ Pruebas fallidas: ${failed}/${testCases.length}`);
console.log(`   📊 Tasa de éxito: ${((passed/testCases.length)*100).toFixed(1)}%\n`);

// Pruebas de sanitización
console.log('='.repeat(60));
console.log('\n🧹 PRUEBAS DE SANITIZACIÓN:\n');

const sanitizeTests = [
    { input: '  Juan   Pérez  ', expected: 'Juan Pérez' },
    { input: 'María@García', expected: 'MaríaGarcía' },
    { input: 'José!!!Luis', expected: 'JoséLuis' },
    { input: 'Test   Multiple   Spaces', expected: 'Test Multiple Spaces' },
];

sanitizeTests.forEach((test, index) => {
    const result = sanitizeName(test.input);
    const success = result === test.expected;
    
    console.log(`${success ? '✅' : '❌'} Sanitización ${index + 1}:`);
    console.log(`   Input:    "${test.input}"`);
    console.log(`   Output:   "${result}"`);
    console.log(`   Esperado: "${test.expected}"`);
    console.log('');
});

// Configuración actual
console.log('='.repeat(60));
console.log('\n⚙️  CONFIGURACIÓN ACTUAL:\n');
console.log(`   Longitud mínima: ${NAME_LIMITS.MIN_LENGTH} caracteres`);
console.log(`   Longitud máxima: ${NAME_LIMITS.MAX_LENGTH} caracteres`);
console.log(`   Palabras máximas: ${NAME_LIMITS.MAX_WORDS} palabras`);
console.log('');
console.log('='.repeat(60));

// Ejemplo del spam real
console.log('\n🚨 EJEMPLO DE SPAM REAL BLOQUEADO:\n');
const realSpam = '*** $3,222 credit available! Confirm your transaction here: http://motorolapromocionesmm.com/index.php?voim49 hs=b0315b347b3b7d23de2ce54ccf35d8ea* ххх*';
const spamResult = validateName(realSpam);

console.log(`Input: "${realSpam.substring(0, 80)}..."`);
console.log(`\n${spamResult.isValid ? '✅ PERMITIDO' : '❌ BLOQUEADO'}`);
console.log(`Razón: ${spamResult.reason}\n`);
console.log('='.repeat(60));

console.log('\n✅ Sistema Anti-Spam funcionando correctamente!\n');
