/**
 * Script para verificar configuración de Google Maps API
 * Uso: node scripts/verify-google-maps.js
 */

require('dotenv').config();
const axios = require('axios');

const GOOGLE_MAPS_API_KEY = process.env.GOOGLE_MAPS_API_KEY;

console.log('\n🔍 Verificando configuración de Google Maps API...\n');

// 1. Verificar que la API key esté configurada
if (!GOOGLE_MAPS_API_KEY) {
  console.error('❌ ERROR: GOOGLE_MAPS_API_KEY no está configurada');
  console.log('\n📝 Solución:');
  console.log('1. Crea un archivo .env en la raíz del proyecto');
  console.log('2. Agrega: GOOGLE_MAPS_API_KEY=TU_API_KEY_AQUI');
  console.log('3. O configura la variable en tu servidor de producción\n');
  process.exit(1);
}

console.log('✅ API key configurada:', GOOGLE_MAPS_API_KEY.substring(0, 10) + '...');

// 2. Test de Places API (Autocomplete)
async function testPlacesAPI() {
  console.log('\n📍 Probando Places API (Autocomplete)...');
  
  try {
    const url = `https://maps.googleapis.com/maps/api/place/autocomplete/json?input=Times Square&key=${GOOGLE_MAPS_API_KEY}`;
    const response = await axios.get(url);
    
    if (response.data.status === 'OK') {
      console.log('✅ Places API funciona correctamente');
      console.log(`   Encontradas ${response.data.predictions.length} sugerencias`);
      return true;
    } else if (response.data.status === 'REQUEST_DENIED') {
      console.error('❌ Places API: REQUEST_DENIED');
      console.log('\n📝 Solución:');
      console.log('1. Ve a: https://console.cloud.google.com/');
      console.log('2. Selecciona tu proyecto');
      console.log('3. Ve a "APIs & Services" > "Library"');
      console.log('4. Busca "Places API (NEW)" y habilítala');
      console.log('5. Verifica que billing esté habilitado\n');
      return false;
    } else {
      console.error('❌ Places API error:', response.data.status);
      console.log('   Error message:', response.data.error_message || 'N/A');
      return false;
    }
  } catch (error) {
    console.error('❌ Error llamando a Places API:', error.message);
    return false;
  }
}

// 3. Test de Geocoding API
async function testGeocodingAPI() {
  console.log('\n🌍 Probando Geocoding API...');
  
  try {
    const url = `https://maps.googleapis.com/maps/api/geocode/json?address=Times Square, New York&key=${GOOGLE_MAPS_API_KEY}`;
    const response = await axios.get(url);
    
    if (response.data.status === 'OK') {
      console.log('✅ Geocoding API funciona correctamente');
      return true;
    } else if (response.data.status === 'REQUEST_DENIED') {
      console.error('❌ Geocoding API: REQUEST_DENIED');
      console.log('\n📝 Solución:');
      console.log('1. Ve a: https://console.cloud.google.com/');
      console.log('2. Habilita "Geocoding API"\n');
      return false;
    } else {
      console.error('❌ Geocoding API error:', response.data.status);
      return false;
    }
  } catch (error) {
    console.error('❌ Error llamando a Geocoding API:', error.message);
    return false;
  }
}

// 4. Test de Directions API
async function testDirectionsAPI() {
  console.log('\n🗺️  Probando Directions API...');
  
  try {
    const url = `https://maps.googleapis.com/maps/api/directions/json?origin=Times Square&destination=Central Park&key=${GOOGLE_MAPS_API_KEY}`;
    const response = await axios.get(url);
    
    if (response.data.status === 'OK') {
      console.log('✅ Directions API funciona correctamente');
      return true;
    } else if (response.data.status === 'REQUEST_DENIED') {
      console.error('❌ Directions API: REQUEST_DENIED');
      console.log('\n📝 Solución:');
      console.log('1. Ve a: https://console.cloud.google.com/');
      console.log('2. Habilita "Directions API"\n');
      return false;
    } else {
      console.error('❌ Directions API error:', response.data.status);
      return false;
    }
  } catch (error) {
    console.error('❌ Error llamando a Directions API:', error.message);
    return false;
  }
}

// 5. Ejecutar todos los tests
async function runAllTests() {
  const results = {
    places: await testPlacesAPI(),
    geocoding: await testGeocodingAPI(),
    directions: await testDirectionsAPI()
  };
  
  console.log('\n' + '='.repeat(50));
  console.log('📊 RESUMEN DE VERIFICACIÓN');
  console.log('='.repeat(50));
  console.log(`Places API (Autocomplete): ${results.places ? '✅ OK' : '❌ FALLA'}`);
  console.log(`Geocoding API:             ${results.geocoding ? '✅ OK' : '❌ FALLA'}`);
  console.log(`Directions API:            ${results.directions ? '✅ OK' : '❌ FALLA'}`);
  console.log('='.repeat(50));
  
  const allPassed = results.places && results.geocoding && results.directions;
  
  if (allPassed) {
    console.log('\n🎉 ¡TODO FUNCIONA CORRECTAMENTE!');
    console.log('El backend está listo para usar Google Maps.\n');
    process.exit(0);
  } else {
    console.log('\n⚠️  ALGUNAS APIs NO FUNCIONAN');
    console.log('Sigue las instrucciones arriba para habilitarlas.\n');
    console.log('📖 Guía completa: CONFIGURAR_GOOGLE_MAPS_API.md\n');
    process.exit(1);
  }
}

// Ejecutar
runAllTests().catch(error => {
  console.error('\n❌ Error ejecutando tests:', error.message);
  process.exit(1);
});
