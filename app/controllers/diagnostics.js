/**
 * Diagnostics Controller - Para verificar configuración
 */

const mongoose = require('mongoose');

/**
 * Verificar configuración de Google Maps API
 */
exports.checkGoogleMapsConfig = async (req, res) => {
  try {
    console.log('🔍 Checking Google Maps configuration...');
    
    // 1. Verificar variable de entorno
    const envKey = process.env.GOOGLE_MAPS_API_KEY;
    console.log('ENV Key:', envKey ? `${envKey.substring(0, 10)}...` : 'NOT SET');
    
    // 2. Verificar AdminSettings
    const AdminSettings = mongoose.model('admin_settings');
    const settings = await AdminSettings.findOne({});
    
    console.log('AdminSettings found:', !!settings);
    
    if (settings) {
      console.log('web_app_google_key:', settings.web_app_google_key ? `${settings.web_app_google_key.substring(0, 10)}...` : 'NOT SET');
      console.log('All Google keys in settings:');
      console.log('- android_user_app_google_key:', !!settings.android_user_app_google_key);
      console.log('- android_provider_app_google_key:', !!settings.android_provider_app_google_key);
      console.log('- ios_user_app_google_key:', !!settings.ios_user_app_google_key);
      console.log('- ios_provider_app_google_key:', !!settings.ios_provider_app_google_key);
      console.log('- web_app_google_key:', !!settings.web_app_google_key);
      console.log('- road_api_google_key:', !!settings.road_api_google_key);
    }
    
    // 3. Resultado final
    const finalKey = settings?.web_app_google_key || envKey;
    
    res.json({
      success: true,
      config: {
        env_key_configured: !!envKey,
        env_key_preview: envKey ? `${envKey.substring(0, 10)}...` : null,
        admin_settings_found: !!settings,
        web_app_google_key_configured: !!settings?.web_app_google_key,
        web_app_google_key_preview: settings?.web_app_google_key ? `${settings.web_app_google_key.substring(0, 10)}...` : null,
        final_key_used: finalKey ? `${finalKey.substring(0, 10)}...` : null,
        final_key_source: settings?.web_app_google_key ? 'admin_settings' : (envKey ? 'environment' : 'none'),
        all_keys: {
          android_user: !!settings?.android_user_app_google_key,
          android_provider: !!settings?.android_provider_app_google_key,
          ios_user: !!settings?.ios_user_app_google_key,
          ios_provider: !!settings?.ios_provider_app_google_key,
          web_app: !!settings?.web_app_google_key,
          road_api: !!settings?.road_api_google_key
        }
      }
    });
    
  } catch (error) {
    console.error('❌ Error checking Google Maps config:', error);
    res.status(500).json({
      success: false,
      error: error.message,
      stack: error.stack
    });
  }
};

/**
 * Test de Google Maps API directamente
 */
exports.testGoogleMapsAPI = async (req, res) => {
  try {
    const axios = require('axios');
    
    // Obtener la API key
    const AdminSettings = mongoose.model('admin_settings');
    const settings = await AdminSettings.findOne({});
    const apiKey = settings?.web_app_google_key || process.env.GOOGLE_MAPS_API_KEY;
    
    if (!apiKey) {
      return res.json({
        success: false,
        error: 'No API key configured',
        message: 'Please configure web_app_google_key in Admin Settings'
      });
    }
    
    // Test de Places API
    const testUrl = `https://maps.googleapis.com/maps/api/place/autocomplete/json?input=Times Square&key=${apiKey}`;
    
    console.log('🧪 Testing Google Maps API...');
    console.log('API Key:', `${apiKey.substring(0, 10)}...`);
    
    const response = await axios.get(testUrl);
    
    console.log('Response status:', response.data.status);
    console.log('Predictions:', response.data.predictions?.length || 0);
    
    res.json({
      success: true,
      test_result: {
        api_key_used: `${apiKey.substring(0, 10)}...`,
        api_key_source: settings?.web_app_google_key ? 'admin_settings' : 'environment',
        google_response_status: response.data.status,
        predictions_count: response.data.predictions?.length || 0,
        working: response.data.status === 'OK',
        error_message: response.data.error_message || null
      },
      sample_predictions: response.data.predictions?.slice(0, 3) || []
    });
    
  } catch (error) {
    console.error('❌ Error testing Google Maps API:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

/**
 * Listar todos los campos de AdminSettings
 */
exports.listAdminSettings = async (req, res) => {
  try {
    const AdminSettings = mongoose.model('admin_settings');
    const settings = await AdminSettings.findOne({});
    
    if (!settings) {
      return res.json({
        success: false,
        message: 'No admin settings found in database'
      });
    }
    
    // Listar todos los campos (sin mostrar valores sensibles completos)
    const settingsObj = settings.toObject();
    const safeSettings = {};
    
    for (const key in settingsObj) {
      if (key.includes('key') || key.includes('secret') || key.includes('password')) {
        // Mostrar solo preview de campos sensibles
        safeSettings[key] = settingsObj[key] ? `${String(settingsObj[key]).substring(0, 10)}...` : null;
      } else {
        safeSettings[key] = settingsObj[key];
      }
    }
    
    res.json({
      success: true,
      settings: safeSettings,
      fields_count: Object.keys(settingsObj).length
    });
    
  } catch (error) {
    console.error('❌ Error listing admin settings:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

module.exports = exports;
