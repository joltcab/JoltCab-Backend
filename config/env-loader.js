/**
 * Environment Configuration Loader
 * Loads and validates environment variables
 */

require('dotenv').config();

const requiredEnvVars = [
    'MONGODB_URI',
    'JWT_SECRET',
    'SESSION_SECRET'
];

const optionalEnvVars = {
    NODE_ENV: 'development',
    PORT: '5000',
    APP_NAME: 'JoltCab',
    LOG_LEVEL: 'info',
    BCRYPT_ROUNDS: '10'
};

class EnvConfig {
    constructor() {
        this.validateRequiredVars();
        this.setDefaults();
    }

    validateRequiredVars() {
        const missing = requiredEnvVars.filter(varName => !process.env[varName]);
        
        if (missing.length > 0) {
            console.error('❌ Missing required environment variables:');
            missing.forEach(varName => console.error(`   - ${varName}`));
            console.error('\n💡 Please check your .env file or set these variables.');
            process.exit(1);
        }
    }

    setDefaults() {
        Object.entries(optionalEnvVars).forEach(([key, defaultValue]) => {
            if (!process.env[key]) {
                process.env[key] = defaultValue;
            }
        });
    }

    get(key, defaultValue = null) {
        return process.env[key] || defaultValue;
    }

    getBoolean(key, defaultValue = false) {
        const value = process.env[key];
        if (value === undefined) return defaultValue;
        return value === 'true' || value === '1' || value === 'yes';
    }

    getNumber(key, defaultValue = 0) {
        const value = process.env[key];
        if (value === undefined) return defaultValue;
        const parsed = parseInt(value, 10);
        return isNaN(parsed) ? defaultValue : parsed;
    }

    // Database
    get database() {
        return {
            mongodb: this.get('MONGODB_URI'),
            redis: this.get('REDIS_URL', 'redis://localhost:6379')
        };
    }

    // API Keys
    get apiKeys() {
        return {
            googleMaps: this.get('GOOGLE_MAPS_API_KEY', ''),
            googleMapsRoad: this.get('GOOGLE_MAPS_ROAD_API_KEY', ''),
            stripeSecret: this.get('STRIPE_SECRET_KEY', ''),
            stripePublishable: this.get('STRIPE_PUBLISHABLE_KEY', ''),
            twilioSid: this.get('TWILIO_ACCOUNT_SID', ''),
            twilioToken: this.get('TWILIO_AUTH_TOKEN', ''),
            twilioPhone: this.get('TWILIO_PHONE_NUMBER', '')
        };
    }

    // Security
    get security() {
        return {
            jwtSecret: this.get('JWT_SECRET'),
            sessionSecret: this.get('SESSION_SECRET'),
            bcryptRounds: this.getNumber('BCRYPT_ROUNDS', 10)
        };
    }

    // Email
    get email() {
        return {
            host: this.get('SMTP_HOST', ''),
            port: this.getNumber('SMTP_PORT', 587),
            user: this.get('SMTP_USER', ''),
            password: this.get('SMTP_PASSWORD', ''),
            from: this.get('EMAIL_FROM', 'noreply@joltcab.com')
        };
    }

    // AWS
    get aws() {
        return {
            accessKeyId: this.get('AWS_ACCESS_KEY_ID', ''),
            secretAccessKey: this.get('AWS_SECRET_ACCESS_KEY', ''),
            bucketName: this.get('AWS_BUCKET_NAME', ''),
            region: this.get('AWS_REGION', 'us-east-1'),
            enabled: this.getBoolean('USE_AWS_S3', false)
        };
    }

    // Firebase
    get firebase() {
        return {
            apiKey: this.get('FIREBASE_API_KEY', ''),
            authDomain: this.get('FIREBASE_AUTH_DOMAIN', ''),
            databaseURL: this.get('FIREBASE_DATABASE_URL', ''),
            projectId: this.get('FIREBASE_PROJECT_ID', ''),
            storageBucket: this.get('FIREBASE_STORAGE_BUCKET', ''),
            messagingSenderId: this.get('FIREBASE_MESSAGING_SENDER_ID', ''),
            serviceAccountPath: this.get('FIREBASE_SERVICE_ACCOUNT_PATH', './config/firebase/serviceAccountKey.json')
        };
    }

    // Features
    get features() {
        return {
            referral: this.getBoolean('ENABLE_REFERRAL', true),
            promoCodes: this.getBoolean('ENABLE_PROMO_CODES', true),
            wallet: this.getBoolean('ENABLE_WALLET', true),
            scheduledRides: this.getBoolean('ENABLE_SCHEDULED_RIDES', true),
            tips: this.getBoolean('ENABLE_TIPS', true),
            tolls: this.getBoolean('ENABLE_TOLLS', true)
        };
    }

    // App Settings
    get app() {
        return {
            name: this.get('APP_NAME', 'JoltCab'),
            port: this.getNumber('PORT', 5000),
            env: this.get('NODE_ENV', 'development'),
            currency: this.get('DEFAULT_CURRENCY', 'USD'),
            currencySymbol: this.get('DEFAULT_CURRENCY_SYMBOL', '$'),
            timezone: this.get('DEFAULT_TIMEZONE', 'America/New_York'),
            distanceUnit: this.get('DEFAULT_DISTANCE_UNIT', 'miles'),
            searchRadius: this.getNumber('DEFAULT_SEARCH_RADIUS', 10),
            phoneMinLength: this.getNumber('PHONE_NUMBER_MIN_LENGTH', 8),
            phoneMaxLength: this.getNumber('PHONE_NUMBER_MAX_LENGTH', 15)
        };
    }

    // Logging
    get logging() {
        return {
            level: this.get('LOG_LEVEL', 'info'),
            debug: this.getBoolean('ENABLE_DEBUG_LOGS', false)
        };
    }
}

const envConfig = new EnvConfig();

module.exports = envConfig;
