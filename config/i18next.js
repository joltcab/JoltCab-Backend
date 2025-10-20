// i18next Multi-language Configuration
const i18next = require('i18next');
const Backend = require('i18next-fs-backend');
const middleware = require('i18next-http-middleware');
const path = require('path');

const initI18next = () => {
    i18next
        .use(Backend)
        .use(middleware.LanguageDetector)
        .init({
            fallbackLng: 'es',
            supportedLngs: ['es', 'en'],
            preload: ['es', 'en'],
            
            backend: {
                loadPath: path.join(__dirname, '../locales/{{lng}}/{{ns}}.json'),
                addPath: path.join(__dirname, '../locales/{{lng}}/{{ns}}.missing.json')
            },
            
            detection: {
                order: ['querystring', 'cookie', 'header'],
                caches: ['cookie'],
                lookupQuerystring: 'lng',
                lookupCookie: 'i18next',
                cookieMinutes: 10080, // 7 days
            },
            
            saveMissing: true,
            debug: process.env.NODE_ENV === 'development',
            
            interpolation: {
                escapeValue: false
            },
            
            ns: ['common', 'auth', 'trip', 'payment', 'admin'],
            defaultNS: 'common'
        });

    console.log('✓ i18next initialized - Multi-language support ready');
    return { i18next, middleware };
};

module.exports = initI18next;
