// Cargar variables de entorno
require('dotenv').config();

setting_detail = {};
process.env.NODE_ENV = process.env.NODE_ENV || 'development';
if (process.env.NODE_ENV == 'production') {
//     var cluster = require('cluster');
//     if (cluster.isMaster) {
//         // Count the machine's CPUs
//         var cpuCount = require('os').cpus().length;

//         // Create a worker for each CPU
//         for (var i = 0; i < cpuCount; i += 1) {
//             cluster.fork();
//         }

// // Code to run if we're in a worker process
//     } else {
//         init();
//     }
  init();
} else {
    init();
}



async function init() {
    var port = parseInt(process.env.PORT) || 3000;
    var config = require('./config/config'),
    mongoose = require('./config/mongoose'),
    express = require('./config/express'),
    db = mongoose(),
    app = express();
    // app.listen(port);

    config_json = require('config.json')('./admin_panel_string.json');
    admin_messages = require('config.json')('./admin_panel_message.json');
    constant_json = require('config.json')('./constants.json');
    push_messages = require('config.json')('./pushMessages.json');
    error_message = require('config.json')('./errorMessages.json');
    installation_setting_message = require('config.json')('./installation_settings_config.json');
    setting_message = require('config.json')('./settings.json');
    success_messages = require('config.json')('./successMessages.json');
    tooltip_json = require('config.json')('./tooltip.json');

    // Initialize Cache Service (Redis)
    const cacheService = require('./app/services/cache.service');
    await cacheService.connect();

    // Load settings BEFORE starting server to avoid race conditions
    var Settings = require('mongoose').model('settings');
    try {
        setting_detail = await Settings.findOne({});
        if (!setting_detail) {
            console.warn('⚠️  Warning: No settings found in database. Creating default settings...');
            // Create default settings document instead of empty object
            setting_detail = new Settings({
                app_name: 'JoltCab',
                countryname: 'United States',
                adminCurrencyCode: 'USD',
                adminCurrency: '$',
                adminTimeZone: 'America/New_York',
                default_Search_radious: 10,
                provider_timeout: 60,
                firebase_admins: []
            });
            await setting_detail.save();
            console.log('✅ Default settings created and saved');
        } else {
            console.log('✅ Settings loaded successfully');
        }
    } catch (error) {
        console.error('❌ Error loading settings:', error);
        // Create a new Settings document even on error
        setting_detail = new Settings({
            app_name: 'JoltCab',
            firebase_admins: []
        });
    }

    const http = require('http');
    const socketIO = require('socket.io');
    const server = http.Server(app);

    server.listen(port + (process.env.NODE_APP_INSTANCE ? parseInt(process.env.NODE_APP_INSTANCE) : 0), '0.0.0.0', async () => {
  
      const io = socketIO(server);
      
      // Hacer io global para que esté disponible en otros módulos
      global.io = io;
      
      // Redis Adapter - OPCIONAL (solo para producción/cluster)
      // Si Redis no está disponible, Socket.IO funciona en memoria (una instancia)
      const USE_REDIS = process.env.USE_REDIS === 'true' || process.env.NODE_ENV === 'production';
      
      if (USE_REDIS) {
        try {
          const { createAdapter } = require('@socket.io/redis-adapter');
          const { createClient } = require('redis');
          
          const REDIS_HOST = process.env.REDIS_HOST || 'localhost';
          const REDIS_PORT = process.env.REDIS_PORT || 6379;
          
          const pubClient = createClient({ 
            socket: {
              host: REDIS_HOST, 
              port: REDIS_PORT 
            }
          });
          const subClient = pubClient.duplicate();
          
          await Promise.all([pubClient.connect(), subClient.connect()]);
          io.adapter(createAdapter(pubClient, subClient));
          
          console.log('✅ Socket.IO using Redis adapter (multi-instance support)');
        } catch (error) {
          console.warn('⚠️  Redis not available, using in-memory adapter (single instance only)');
          console.warn('   For production/cluster, set USE_REDIS=true and ensure Redis is running');
        }
      } else {
        console.log('📡 Socket.IO using in-memory adapter (development mode)');
      }

      var Providers = require('./app/controllers/providers');
      var Trips = require('./app/controllers/trip');

      io.on('connection', socket => {

        socket.on('trip_detail_notify', function (data, ackFn) {
          var trip_id ="'"+data.trip_id+"'";
          io.emit(trip_id, {is_trip_updated: true, trip_id: trip_id});
        });

        socket.on('update_location', function (data, ackFn) {
          var trip_id ="'"+data.trip_id+"'";
          var provider_id ="'"+data.provider_id+"'";
          Providers.update_location_socket({body: data}, function(response){
            ackFn(response);
            if(data.trip_id && response.success){
              io.emit(trip_id , {is_trip_updated: false, trip_id: trip_id, "bearing": data.bearing, "location": response.providerLocation, "total_time": response.total_time, "total_distance": response.total_distance});
            } else {
              io.emit(provider_id , {"bearing": data.bearing, "location": response.providerLocation, provider_id: data.provider_id});
            }
          });
        });

      });
      
      console.log('Magic happens on port ' + port);
    });

    app.post('/check_language', function (req, res) {
        
      var cookieOptions = {
         httpOnly: true,
         expires:new Date(new Date().getTime()+86409000),
         maxAge:86409000
      }

      require('./app/controllers/constant');

      if(req.body.type == 'admin'){
        if(LANGUAGES.arebic == req.cookies.language){
            config_json = require('config.json')('./admin_panel_string _arabic.json');
            res.cookie('language', 'Arebic',cookieOptions); 
           res.json({success:true});
        }else{
           config_json = require('config.json')('./admin_panel_string.json');
            res.cookie('language', 'English',cookieOptions);
           res.json({success:true});
        }
      }else{
         config_json = require('config.json')('./admin_panel_string.json');
      }
        
    });


    app.post('/change_language', function (req, res) {
      require('./app/controllers/constant');

      var cookieOptions = {
       httpOnly: true,
        expires:new Date(new Date().getTime()+86409000),
        maxAge:86409000
      }

      if(LANGUAGES.arebic == req.body.language){
          config_json = require('config.json')('./admin_panel_string _arabic.json');
          res.cookie('language', 'Arebic',cookieOptions); 
          res.json({success:true});
      }else{
         config_json = require('config.json')('./admin_panel_string.json');
         res.cookie('language', 'English',cookieOptions);
        res.json({success:true});
      }
    });

    app.get('*', function (req, res) {
        res.render('errorPage');
    });

    module.exports = app;
}



