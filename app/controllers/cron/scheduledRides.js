/**
 * Scheduled Rides Processor
 * Portado de Base44: processScheduledRides.js
 * 
 * Procesa viajes programados:
 * - Recordatorios 1 hora antes
 * - Auto-asignación 30 min antes
 * - Recordatorio a driver 15 min antes
 * - Activación en tiempo programado
 * - Cancelación automática
 */

const mongoose = require('mongoose');
const moment = require('moment');

/**
 * Procesar viajes programados
 * Llamado desde el cron cada 5 minutos
 */
exports.processScheduledRides = async () => {
  try {
    const now = new Date();
    const processed = {
      reminders_sent: 0,
      drivers_assigned: 0,
      rides_activated: 0,
      rides_cancelled: 0,
      errors: []
    };

    console.log('🕐 [ProcessScheduledRides] Starting at:', now.toISOString());

    // 1. Obtener viajes programados pendientes
    const Request = mongoose.model('request');
    const scheduledRides = await Request.find({
      is_schedule_trip: true,
      is_trip_cancelled: 0,
      is_trip_completed: 0,
      server_start_time_for_schedule: { $exists: true }
    }).populate('user').populate('service_type');

    console.log('📊 [ProcessScheduledRides] Found', scheduledRides.length, 'scheduled rides');

    for (const ride of scheduledRides) {
      try {
        const scheduledTime = new Date(ride.server_start_time_for_schedule);
        const minutesUntilRide = (scheduledTime - now) / 1000 / 60;

        // A) Enviar recordatorio al pasajero 1 hora antes
        if (minutesUntilRide <= 60 && minutesUntilRide > 55 && !ride.reminder_sent_passenger) {
          try {
            const Notification = mongoose.model('notification');
            await Notification.create({
              user: ride.user._id,
              type: 'info',
              title: '🕐 Ride Reminder',
              message: `Your scheduled ride is in 1 hour at ${moment(scheduledTime).format('h:mm A')}`,
              data: { ride_id: ride._id },
              read: false
            });

            ride.reminder_sent_passenger = true;
            await ride.save();

            processed.reminders_sent++;
            console.log('✅ [ProcessScheduledRides] Reminder sent to passenger for ride:', ride._id);
          } catch (notifError) {
            console.error('⚠️ Error sending passenger reminder:', notifError);
          }
        }

        // B) Auto-asignar conductor 30 minutos antes
        if (minutesUntilRide <= 30 && 
            minutesUntilRide > 25 && 
            !ride.provider && 
            !ride.driver_assigned) {
          
          try {
            console.log('🎯 [ProcessScheduledRides] Auto-assigning driver for ride:', ride._id);

            // Llamar a la función de asignación
            const assignController = require('../trips/assignDriver');
            const mockReq = {
              user: { id: ride.user._id, email: ride.user.email },
              body: {
                ride_id: ride._id,
                prefer_closest: true,
                max_wait_time_minutes: 15
              }
            };

            const mockRes = {
              json: (data) => data,
              status: (code) => ({ json: (data) => data })
            };

            const assignResult = await assignController.assignDriver(mockReq, mockRes);

            if (assignResult.success) {
              ride.driver_assigned = true;
              ride.driver_assignment_time = new Date();
              await ride.save();

              processed.drivers_assigned++;
              console.log('✅ [ProcessScheduledRides] Driver assigned for ride:', ride._id);
            } else {
              console.warn('⚠️ [ProcessScheduledRides] No driver found for ride:', ride._id);
              
              // Si falta poco tiempo, notificar al pasajero
              if (minutesUntilRide <= 20) {
                const Notification = mongoose.model('notification');
                await Notification.create({
                  user: ride.user._id,
                  type: 'alert',
                  title: '⚠️ Driver Not Found Yet',
                  message: 'We are still looking for a driver for your scheduled ride',
                  data: { ride_id: ride._id },
                  read: false
                });
              }
            }
          } catch (assignError) {
            console.error('❌ Error assigning driver:', assignError);
            processed.errors.push({
              ride_id: ride._id,
              error: 'Failed to assign driver',
              details: assignError.message
            });
          }
        }

        // C) Recordatorio al conductor 15 minutos antes
        if (minutesUntilRide <= 15 && 
            minutesUntilRide > 10 && 
            ride.provider &&
            !ride.reminder_sent_driver) {
          
          try {
            const Provider = mongoose.model('provider');
            const provider = await Provider.findById(ride.provider).populate('user');

            if (provider && provider.user) {
              const Notification = mongoose.model('notification');
              await Notification.create({
                user: provider.user,
                type: 'alert',
                title: '⏰ Ride Starting Soon',
                message: `Your scheduled ride starts in ${Math.round(minutesUntilRide)} minutes`,
                data: { ride_id: ride._id },
                read: false
              });

              ride.reminder_sent_driver = true;
              await ride.save();

              processed.reminders_sent++;
              console.log('✅ [ProcessScheduledRides] Reminder sent to driver for ride:', ride._id);
            }
          } catch (notifError) {
            console.error('⚠️ Error sending driver reminder:', notifError);
          }
        }

        // D) Activar viaje a la hora programada (con margen de 2 min)
        if (minutesUntilRide <= 2 && minutesUntilRide >= -5 && ride.status !== 'accepted') {
          if (ride.provider) {
            // Activar viaje
            ride.status = 'accepted';
            ride.accepted_at = new Date();
            await ride.save();

            // Notificar al conductor que puede empezar
            try {
              const Provider = mongoose.model('provider');
              const provider = await Provider.findById(ride.provider).populate('user');

              if (provider && provider.user) {
                const Notification = mongoose.model('notification');
                await Notification.create({
                  user: provider.user,
                  type: 'ride_started',
                  title: '🚗 Time to Start Ride',
                  message: 'Your scheduled ride is ready to start',
                  data: { ride_id: ride._id },
                  read: false
                });
              }
            } catch (notifError) {
              console.error('⚠️ Error notifying driver:', notifError);
            }

            processed.rides_activated++;
            console.log('✅ [ProcessScheduledRides] Ride activated:', ride._id);
          } else {
            // Cancelar si no hay conductor
            ride.is_trip_cancelled = 1;
            ride.cancel_reason = 'no_driver_found';
            ride.cancelled_by = 'system';
            ride.cancelled_at = new Date();
            await ride.save();

            // Notificar al pasajero
            try {
              const Notification = mongoose.model('notification');
              await Notification.create({
                user: ride.user._id,
                type: 'alert',
                title: '❌ Ride Cancelled',
                message: 'Sorry, we couldn\'t find a driver for your scheduled ride',
                data: { ride_id: ride._id },
                read: false
              });
            } catch (notifError) {
              console.error('⚠️ Error notifying passenger:', notifError);
            }

            processed.rides_cancelled++;
            console.log('⚠️ [ProcessScheduledRides] Ride cancelled (no driver):', ride._id);
          }
        }

        // E) Cancelar si pasaron más de 30 min y no se asignó conductor
        if (minutesUntilRide < -30 && !ride.provider && !ride.is_trip_cancelled) {
          ride.is_trip_cancelled = 1;
          ride.cancel_reason = 'no_driver_found_timeout';
          ride.cancelled_by = 'system';
          ride.cancelled_at = new Date();
          await ride.save();

          processed.rides_cancelled++;
          console.log('⚠️ [ProcessScheduledRides] Ride cancelled (timeout):', ride._id);
        }

      } catch (error) {
        console.error(`❌ Error processing scheduled ride ${ride._id}:`, error);
        processed.errors.push({
          ride_id: ride._id,
          error: error.message
        });
      }
    }

    console.log('✅ [ProcessScheduledRides] Completed:', processed);

    return {
      success: true,
      processed_at: now.toISOString(),
      total_scheduled_rides: scheduledRides.length,
      summary: processed
    };

  } catch (error) {
    console.error('❌ Process scheduled rides error:', error);
    return {
      success: false,
      error: error.message
    };
  }
};

/**
 * Endpoint HTTP para testing
 * GET /api/cron/process-scheduled-rides
 */
exports.processScheduledRidesEndpoint = async (req, res) => {
  try {
    // Verificar secret para seguridad
    const cronSecret = req.headers['x-cron-secret'];
    if (cronSecret !== process.env.CRON_SECRET) {
      return res.status(401).json({
        success: false,
        error: 'Unauthorized'
      });
    }

    const result = await exports.processScheduledRides();
    return res.json(result);

  } catch (error) {
    console.error('❌ Process scheduled rides endpoint error:', error);
    return res.status(500).json({
      success: false,
      error: error.message
    });
  }
};
