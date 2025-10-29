/**
 * AI Driver Matching Controller
 * Portado de Base44: aiDriverMatching.js
 * 
 * Matching inteligente de conductor y pasajero usando OpenAI
 * Considera:
 * - Distancia y ETA
 * - Rating y experiencia del conductor
 * - Historial de cancelaciones
 * - Preferencias del pasajero
 * - Compatibilidad
 * - Eficiencia de ruta
 */

const mongoose = require('mongoose');
const OpenAI = require('openai');
const driversController = require('../trips/findNearbyDrivers');

// Configurar OpenAI
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

/**
 * Matching con IA
 * POST /api/ai/match-driver
 */
exports.matchDriver = async (req, res) => {
  try {
    // Usuario debe estar autenticado
    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: 'Unauthorized'
      });
    }

    const {
      ride_id,
      passenger_email,
      pickup_lat,
      pickup_lng,
      dropoff_lat,
      dropoff_lng,
      service_type_id
    } = req.body;

    console.log('🤖 [AIDriverMatching] Starting AI matching for ride:', ride_id);

    // 1. Buscar conductores cercanos
    const mockReq = {
      body: {
        pickup_lat,
        pickup_lng,
        service_type_id,
        max_distance_km: 15,
        min_rating: 3.5,
        limit: 20
      }
    };

    const mockRes = {
      json: (data) => data,
      status: (code) => ({ json: (data) => data })
    };

    const driversResult = await driversController.findNearbyDrivers(mockReq, mockRes);
    const availableDrivers = driversResult.drivers || [];

    console.log('👥 [AIDriverMatching] Available drivers:', availableDrivers.length);

    if (availableDrivers.length === 0) {
      return res.json({
        success: false,
        message: 'No drivers available',
        matched_driver: null
      });
    }

    // 2. Obtener historial del pasajero
    const Request = mongoose.model('request');
    
    const passengerRides = await Request.countDocuments({
      user: req.user.id,
      status: 'completed'
    });

    const passengerCancellations = await Request.countDocuments({
      user: req.user.id,
      status: 'cancelled'
    });

    console.log('📊 [AIDriverMatching] Passenger stats:', {
      rides: passengerRides,
      cancellations: passengerCancellations
    });

    // 3. Obtener historial de cada conductor
    const driversWithHistory = await Promise.all(
      availableDrivers.map(async (driver) => {
        const driverRides = await Request.countDocuments({
          provider: driver.driver_id,
          status: 'completed'
        });

        const driverCancellations = await Request.countDocuments({
          provider: driver.driver_id,
          status: 'cancelled'
        });

        const cancellationRate = driverRides > 0
          ? (driverCancellations / (driverRides + driverCancellations)) * 100
          : 0;

        return {
          ...driver,
          total_completed_rides: driverRides,
          cancellation_rate: Math.round(cancellationRate * 10) / 10,
          acceptance_rate: Math.round((100 - cancellationRate) * 10) / 10
        };
      })
    );

    console.log('📈 [AIDriverMatching] Drivers with history prepared');

    // 4. Preparar datos para IA
    const driversData = driversWithHistory.map(d => ({
      driver_id: d.driver_id,
      driver_name: d.driver_name,
      distance_km: d.distance_km,
      eta_minutes: d.eta_minutes,
      rating: d.rating,
      total_trips: d.total_completed_rides,
      cancellation_rate: d.cancellation_rate,
      vehicle: `${d.vehicle.make} ${d.vehicle.model}`,
      vehicle_year: d.vehicle.year,
      vehicle_color: d.vehicle.color
    }));

    const prompt = `You are an intelligent driver-matching AI for a ride-hailing platform.

Passenger Info:
- Total rides: ${passengerRides}
- Cancellations: ${passengerCancellations}
- Pickup: ${pickup_lat}, ${pickup_lng}
- Dropoff: ${dropoff_lat}, ${dropoff_lng}

Available Drivers:
${JSON.stringify(driversData, null, 2)}

Your task: Select the BEST driver considering:
1. Proximity (shorter distance = better)
2. ETA (faster arrival = better)
3. Driver rating (higher = better)
4. Experience (more trips = better)
5. Reliability (lower cancellation rate = better)
6. Vehicle quality (newer = better)

Prioritize:
- Distance and ETA (40% weight)
- Driver rating (30% weight)
- Reliability (20% weight)
- Experience (10% weight)

Respond with ONLY a JSON object:
{
  "selected_driver_id": "driver_id_here",
  "reasoning": "Brief explanation of why this driver is the best match",
  "confidence_score": 0.92,
  "alternative_driver_id": "backup_option_id"
}`;

    console.log('🤖 [AIDriverMatching] Calling OpenAI...');

    // 5. Llamar a OpenAI
    const completion = await openai.chat.completions.create({
      model: process.env.OPENAI_MODEL || 'gpt-4',
      messages: [
        {
          role: 'system',
          content: 'You are an expert AI for matching drivers and passengers in a ride-hailing platform. Always respond with valid JSON.'
        },
        {
          role: 'user',
          content: prompt
        }
      ],
      response_format: { type: 'json_object' },
      temperature: 0.3
    });

    const aiResponse = JSON.parse(completion.choices[0].message.content);

    console.log('✅ [AIDriverMatching] AI response received:', {
      selected: aiResponse.selected_driver_id,
      confidence: aiResponse.confidence_score
    });

    // 6. Buscar el conductor seleccionado
    const selectedDriver = driversWithHistory.find(
      d => d.driver_id.toString() === aiResponse.selected_driver_id
    );

    const alternativeDriver = driversWithHistory.find(
      d => d.driver_id.toString() === aiResponse.alternative_driver_id
    );

    if (!selectedDriver) {
      // Fallback: seleccionar el más cercano
      console.log('⚠️ [AIDriverMatching] AI selection failed, using fallback');
      
      const fallbackDriver = driversWithHistory[0];

      return res.json({
        success: true,
        matched_driver: fallbackDriver,
        alternative_driver: driversWithHistory[1] || null,
        ai_analysis: {
          reasoning: 'AI selection failed, used nearest driver',
          confidence_score: 0.5,
          fallback: true
        }
      });
    }

    // 7. Asignar conductor al viaje si ride_id fue proporcionado
    if (ride_id) {
      console.log('📝 [AIDriverMatching] Assigning driver to ride...');

      const ride = await Request.findById(ride_id);
      
      if (ride) {
        const Provider = mongoose.model('provider');
        const provider = await Provider.findById(selectedDriver.driver_id);

        if (provider) {
          ride.provider = provider._id;
          ride.status = 'accepted';
          ride.accepted_at = new Date();
          await ride.save();

          console.log('✅ [AIDriverMatching] Driver assigned to ride');

          // Enviar notificaciones
          try {
            const Notification = mongoose.model('notification');
            
            // Notificar al conductor
            await Notification.create({
              user: provider.user,
              type: 'ride_request',
              title: '🚗 New Ride Request',
              message: 'You have a new ride request nearby (AI matched)',
              data: { ride_id: ride._id },
              read: false
            });

            // Notificar al pasajero
            await Notification.create({
              user: ride.user,
              type: 'ride_accepted',
              title: '✅ Driver Assigned',
              message: `${selectedDriver.driver_name} is on the way!`,
              data: { 
                ride_id: ride._id, 
                driver_name: selectedDriver.driver_name 
              },
              read: false
            });

            console.log('✅ [AIDriverMatching] Notifications sent');
          } catch (notifError) {
            console.error('⚠️ [AIDriverMatching] Error sending notifications:', notifError);
          }
        }
      }
    }

    console.log('🎉 [AIDriverMatching] AI matching completed successfully');

    return res.json({
      success: true,
      matched_driver: selectedDriver,
      alternative_driver: alternativeDriver || null,
      ai_analysis: {
        reasoning: aiResponse.reasoning,
        confidence_score: aiResponse.confidence_score,
        model_used: process.env.OPENAI_MODEL || 'gpt-4'
      },
      ride_updated: !!ride_id,
      total_candidates: availableDrivers.length
    });

  } catch (error) {
    console.error('❌ AI driver matching error:', error);
    return res.status(500).json({
      success: false,
      error: error.message || 'Failed to match driver'
    });
  }
};
