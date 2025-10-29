#!/usr/bin/env node

/**
 * Script para generar password MD5 para admin
 * Uso: node scripts/generate-admin-password.js "tu_password"
 */

const crypto = require('crypto');

// Obtener password del argumento o usar el default
const password = process.argv[2] || '@Odg4383@';

// Generar hash MD5
const hashedPassword = crypto
  .createHash('md5')
  .update(password)
  .digest('hex');

console.log('\n==============================================');
console.log('🔐 JoltCab - Generador de Password MD5');
console.log('==============================================\n');
console.log('Password original:', password);
console.log('Password MD5:     ', hashedPassword);
console.log('\n==============================================');
console.log('📋 Usa este hash en MongoDB para el campo "password"');
console.log('==============================================\n');

// También mostrar el comando de MongoDB
console.log('💡 Comando MongoDB para actualizar admin:');
console.log('-------------------------------------------');
console.log(`db.admins.updateOne(
  { email: "admin@joltcab.com" },
  { $set: { password: "${hashedPassword}" } }
)`);
console.log('\n');
