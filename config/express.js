var config = require('./config');
var express = require('express');
var bodyParser = require('body-parser');
var multer = require('multer');
var cons = require('consolidate');
var session = require("express-session");
var moment = require('moment');
var twilio = require('twilio');
var nodemailer = require('nodemailer');
var dotenv = require('dotenv');
var path = require("path");
var compression = require('compression');
var async = require("async");
var cookieParser = require('cookie-parser')
var app = express();

function parallel(middlewares) {
    return function (req, res, next) {
        async.each(middlewares, function (mw, cb) {
            mw(req, res, cb);
        }, next);
    };
}

module.exports = function () {

    // CORS Configuration - FIRST
    app.use(function(req, res, next) {
        // Permitir orígenes de desarrollo y producción
        const allowedOrigins = [
            'http://localhost:5173',
            'http://localhost:3000',
            'https://joltcab.com',
            'https://www.joltcab.com',
            'https://admin.joltcab.com',
            'https://jolt-cab-c98e6d49.vercel.app',
            'https://joltcab.vercel.app'
        ];
        const origin = req.headers.origin;
        
        if (allowedOrigins.includes(origin)) {
            res.header("Access-Control-Allow-Origin", origin);
        } else if (origin && (origin.includes('joltcab.com') || origin.includes('vercel.app'))) {
            // Permitir cualquier subdominio de joltcab.com o vercel.app
            res.header("Access-Control-Allow-Origin", origin);
        } else {
            // En desarrollo, permitir cualquier origen
            res.header("Access-Control-Allow-Origin", origin || "*");
        }
        
        res.header("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS, PATCH");
        res.header("Access-Control-Allow-Headers", "Origin, X-Requested-With, Content-Type, Accept, Authorization, Content-Length");
        res.header("Access-Control-Allow-Credentials", "true");
        res.header("Access-Control-Max-Age", "86400"); // 24 horas de cache para preflight
        
        // Handle preflight requests
        if (req.method === 'OPTIONS') {
            return res.sendStatus(200);
        }
        next();
    });

    // Trust proxy - CRITICAL for Twilio signature validation in Replit
    app.set('trust proxy', true);

    // Cookie parser - BEFORE session
    app.use(cookieParser());

    // Session configuration - SYNCHRONOUS (moved async Redis init to server.js)
    const SESSION_SECRET = process.env.SESSION_SECRET || 'SOMERANDOMSECRETHERE';
    
    // Always use memory sessions for now - Express config is synchronous
    // Redis sessions will be configured in server.js if needed
    app.use(session({
        secret: SESSION_SECRET,
        resave: true,
        saveUninitialized: true,
        cookie: { 
            maxAge: 1000 * 60 * 60,
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production'
        }
    }));
    
    console.log('📝 Session middleware configured');

    // Monitoring middleware
    const monitoringService = require('../app/services/monitoring.service');
    app.use(monitoringService.requestMonitor());

    // Body parsers and static files
    // For Twilio webhooks, we need the raw body for signature validation
    app.use(bodyParser.json({limit: '50mb'}));
    app.use(bodyParser.urlencoded({limit: "50mb", extended: true, parameterLimit: 1000000}));
    app.use(compression());
    app.use(express.static('./public', {maxAge: '1y'}));
    app.use(express.static('./data', {maxAge: '1d'}));
    
    // Multer - skip for wallet routes
    app.use(function(req, res, next) {
        if (req.path === '/user_add_wallet_amount') {
            return next();
        }
        multer({dest: './data/'}).any()(req, res, next);
    });
    // app.use(i18n.init);
    ///////////////////////////

    ///// FOR E-mail ANd SMS purpose //////
    //dotenv.config({path: 'installation_settings_config.env', silent: true});
    // dotenv.config({path: 'admin_panel_string.env', silent: true});
    // dotenv.config({path: 'tooltip.env', silent: true});
    //dotenv.config({path: 'settings.env', silent: true});
    // dotenv.config({path: 'partner_panel_string.env', silent: true});
    // dotenv.config({path: 'constants.env', silent: true});
    // dotenv.config({path: 'pushMessages.env', silent: true});
    // dotenv.config({path: 'errorMessages.env', silent: true});
    // dotenv.config({path: 'successMessages.env', silent: true});
    // dotenv.config({path: 'admin_panel_message.env', silent: true});
    //////////////////////////////
    
    
    app.set('views', ['./app/views', './app/views/new_design_user', './app/views/new_design_user/blog', './app/views/user', './app/views/provider','./app/views/partner','./app/views/new_design_dispatcher','./app/views/dispatcher', './app/views/corporate']);///This line defines where our HTML files are placed so that Server can locate and render them ! Easy enough.
    app.engine('html', require('ejs').renderFile, cons.swig);
    app.set('view engine', 'html');//This line set the view engine or simply presentation factor to EJS which is responsible for HTML rendering.

    require('../app/routes/admin')(app);
    require('../app/routes/country')(app);
    require('../app/routes/city')(app);
    require('../app/routes/citytype')(app);
    require('../app/routes/users')(app);
    require('../app/routes/providers')(app);
    require('../app/routes/trip')(app);
    require('../app/routes/card')(app);
    require('../app/routes/scheduledtrip')(app);
    require('../app/routes/providerdocument')(app);
    require('../app/routes/userdocument')(app);
    require('../app/routes/emergency_contact_detail')(app);
    require('../app/routes/cron')(app);
    require('../app/routes/provider_earning')(app);
    require('../app/routes/bank_detail')(app);
    require('../app/routes/wallet_history')(app);

    // WhatsApp Integration
    require('../app/routes/whatsapp')(app);
    
    // AI Integration (Precios dinámicos, asignación inteligente, soporte)
    require('../app/routes/ai')(app);

    // Start 14 March
    require('../app/routes/provider_analytics')(app);
    // End 14 March


    //////////////// ADMIN ROUTES ///////////////////
    // require('../app/admin_routes/sms_detail')(app);
    require('../app/admin_routes/email_detail')(app);
    require('../app/admin_routes/admin')(app);
    require('../app/admin_routes/city')(app);
    require('../app/admin_routes/city_service_types')(app);
    require('../app/admin_routes/country')(app);
    require('../app/admin_routes/dashboard')(app);
    require('../app/admin_routes/corporate')(app);
    require('../app/admin_routes/dispatcher')(app);
    require('../app/admin_routes/documents')(app);
    require('../app/admin_routes/information')(app);
    require('../app/admin_routes/map_view')(app);
    require('../app/admin_routes/partner')(app);
    require('../app/admin_routes/promo_code')(app);
    require('../app/admin_routes/provider')(app);
    require('../app/admin_routes/request')(app);
    require('../app/admin_routes/reviews')(app);
    require('../app/admin_routes/schedule')(app);
    require('../app/admin_routes/service_type')(app);
    require('../app/admin_routes/settings')(app);
    require('../app/admin_routes/user')(app);
    require('../app/admin_routes/payment_transaction')(app);

    // Start 14 March
    require('../app/admin_routes/trip_earning')(app);
    require('../app/admin_routes/daily_earning')(app);
    // End 14 March

    // Start 16 March
    require('../app/admin_routes/weekly_earning')(app);
    // End 16 March

    // Start 20 March
    require('../app/admin_routes/admin_partner_weekly_earning')(app);
    
    // partner panel //
    require('../app/admin_routes/partner_earning')(app);
    // End 20 March

    require('../app/admin_routes/provider_earning')(app);
    require('../app/admin_routes/provider_daily_earning')(app);
    require('../app/admin_routes/provider_weekly_earning')(app);
   
    require('../app/admin_routes/pending_payments')(app);
    require('../app/admin_routes/bank_detail')(app);
    require('../app/admin_routes/send_mass_notification')(app);
    require('../app/admin_routes/hotel')(app);
    require('../app/admin_routes/send_mass_sms')(app);

    // Start 6 March
    require('../app/admin_routes/wallet_history')(app);
    require('../app/admin_routes/languages')(app);
    require('../app/admin_routes/transaction_history')(app);
    require('../app/admin_routes/auth')(app);
    require('../app/admin_routes/partner_payments')(app);
    require('../app/admin_routes/notifications')(app);
    // End 6 March

    // PostgreSQL Migration Routes - October 2025
    require('../app/routes/reports')(app);
    require('../app/routes/referrals')(app);
    require('../app/routes/support')(app);
    require('../app/routes/notifications')(app);
    require('../app/routes/settings-pg')(app);
    // End PostgreSQL Migration Routes

    require('../app/user_routes/user')(app);
    require('../app/user_routes/trip')(app);
    // require('../app/user_routes/payments')(app);
    require('../app/user_routes/new_design')(app);

    require('../app/provider_routes/provider')(app);
    require('../app/provider_routes/trip')(app);
    // require('../app/provider_routes/payments')(app);


    require('../app/corporate_routes/corporate')(app);
    require('../app/corporate_routes/corporate_payments')(app);
    
    require('../app/admin_routes/blog')(app);
    require('../app/admin_routes/profile')(app);
    require('../app/user_routes/blog')(app);
    
    // ==================== API ROUTES FOR REACT FRONTEND ====================
    // Rutas API REST para el frontend React modernizado
    app.use('/api/auth', require('../app/routes/api/auth'));
    app.use('/api/setup', require('../app/routes/api/setup')); // Setup temporal
    
    // Más rutas API se agregarán aquí según se necesiten
    // app.use('/api/admin', require('../app/routes/api/admin'));
    // app.use('/api/users', require('../app/routes/api/users'));
    // app.use('/api/providers', require('../app/routes/api/providers'));
    // app.use('/api/trips', require('../app/routes/api/trips'));
    // ======================================================================
    
    // ==================== MONITORING & CACHE ====================
    require('../app/routes/monitoring')(app);
    // ============================================================
    
    // ==================== NEW FEATURES ====================
    require('../app/routes/emergency')(app);      // Botón de pánico
    require('../app/routes/chat')(app);           // Chat en tiempo real
    require('../app/routes/negotiation')(app);    // Ofertas/Precio negociado
    require('../app/routes/share')(app);          // Compartir viaje y Waze
    require('../app/routes/dashboard')(app);      // Dashboards actualizados
    require('../app/routes/maps')(app);           // Google Maps proxy
    require('../app/routes/diagnostics')(app);    // Diagnostics
    require('../app/routes/dashboardDemo')(app);  // Dashboard Demo (sin auth)
    // ======================================================
    
    // ==================== BASE44 PORTED ====================
    require('../app/routes/auth')(app);           // Authentication (Base44)
    // require('../app/routes/trips')(app);          // Trips & Fares (Base44)
    // require('../app/routes/payments')(app);       // Payments (Base44)
    // require('../app/routes/sms')(app);            // SMS (Base44)
    // require('../app/routes/verification')(app);   // Verification (Base44)
    // require('../app/routes/earnings')(app);       // Earnings (Base44)
    // require('../app/routes/cms')(app);            // CMS (Base44)
    // require('../app/routes/storage')(app);        // Storage (Base44)
    // require('../app/routes/seeding')(app);        // Seeding (Base44)
    require('../app/routes/adminDashboard')(app); // Admin Dashboard Metrics (Base44)
    // ======================================================
    
    return app;
};