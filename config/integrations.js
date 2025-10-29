/**
 * Configuración de Integraciones Externas
 * Para funciones portadas de Base44
 */

require('dotenv').config();

module.exports = {
  // OpenAI (para IA y verificación)
  openai: {
    apiKey: process.env.OPENAI_API_KEY,
    model: process.env.OPENAI_MODEL || 'gpt-4',
    visionModel: process.env.OPENAI_VISION_MODEL || 'gpt-4-vision-preview',
  },

  // Twilio (SMS y WhatsApp)
  twilio: {
    accountSid: process.env.TWILIO_ACCOUNT_SID,
    authToken: process.env.TWILIO_AUTH_TOKEN,
    phoneNumber: process.env.TWILIO_PHONE_NUMBER,
    whatsappNumber: process.env.TWILIO_WHATSAPP_NUMBER || 'whatsapp:+14155238886',
  },

  // Stripe (Pagos)
  stripe: {
    secretKey: process.env.STRIPE_SECRET_KEY,
    publishableKey: process.env.STRIPE_PUBLISHABLE_KEY,
    webhookSecret: process.env.STRIPE_WEBHOOK_SECRET,
  },

  // AWS S3 / Cloudflare R2 (Storage)
  storage: {
    provider: process.env.STORAGE_PROVIDER || 's3', // 's3' or 'r2'
    
    // AWS S3
    s3: {
      accessKeyId: process.env.AWS_ACCESS_KEY_ID,
      secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
      region: process.env.AWS_REGION || 'us-east-1',
      bucket: process.env.AWS_BUCKET_NAME,
    },

    // Cloudflare R2
    r2: {
      accessKeyId: process.env.R2_ACCESS_KEY_ID,
      secretAccessKey: process.env.R2_SECRET_ACCESS_KEY,
      endpoint: process.env.R2_ENDPOINT,
      bucket: process.env.R2_BUCKET_NAME,
    },
  },

  // Google Maps (ya existente, pero agregando más opciones)
  googleMaps: {
    apiKey: process.env.GOOGLE_MAPS_API_KEY,
    // Opciones adicionales para funciones de Base44
    enablePlaces: true,
    enableDirections: true,
    enableGeocoding: true,
    enableDistanceMatrix: true,
  },

  // Firebase (Push Notifications - ya existente)
  firebase: {
    // Ya configurado en tu backend
  },

  // Configuración de Cron Jobs
  cron: {
    scheduledRides: process.env.CRON_SCHEDULED_RIDES || '*/5 * * * *', // cada 5 min
    dailyReports: process.env.CRON_DAILY_REPORTS || '0 0 * * *', // diario a medianoche
    documentExpiry: process.env.CRON_DOCUMENT_EXPIRY || '0 8 * * *', // diario a las 8am
    cleanup: process.env.CRON_CLEANUP || '0 2 * * *', // diario a las 2am
  },

  // Background Checks (opcional)
  backgroundCheck: {
    provider: process.env.BACKGROUND_CHECK_PROVIDER || 'checkr',
    apiKey: process.env.BACKGROUND_CHECK_API_KEY,
  },
};
