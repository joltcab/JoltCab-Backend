/**
 * Calculate Fare Controller
 * Portado de Base44: calculateFare.js
 * 
 * Calcula tarifa completa considerando:
 * - Precio base
 * - Distancia
 * - Tiempo
 * - Surge pricing (horas pico)
 * - Zone pricing
 * - Waiting time
 * - Taxes
 * - Promo codes
 */

const mongoose = require('mongoose');

/**
 * Calcular tarifa
 * POST /api/trips/calculate-fare
 */
exports.calculateFare = async (req, res) => {
  try {
    // Usuario debe estar autenticado
    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: 'Unauthorized'
      });
    }

    const {
      service_type_id,
      city_id,
      distance_km,
      duration_minutes,
      pickup_zone_id,
      dropoff_zone_id,
      scheduled_time, // Para surge pricing
      waiting_time_minutes = 0,
      promo_code = null
    } = req.body;

    console.log('💰 [CalculateFare] Calculating fare for:', {
      service_type_id,
      city_id,
      distance_km,
      duration_minutes
    });

    // 1. Obtener configuración de precios
    const ServiceType = mongoose.model('service_type');
    const serviceType = await ServiceType.findById(service_type_id);

    if (!serviceType) {
      return res.status(404).json({
        success: false,
        error: 'Service type not found'
      });
    }

    // Usar configuración del service type
    const config = {
      base_price: serviceType.base_price || 0,
      distance_for_base_price: serviceType.base_distance || 0,
      price_per_unit_distance: serviceType.price_per_unit_distance || 0,
      price_per_unit_time: serviceType.price_per_unit_time || 0,
      waiting_time_start_after_minute: serviceType.waiting_time_limit || 0,
      price_for_waiting_time: serviceType.waiting_charge || 0,
      user_miscellaneous_fee: serviceType.miscellaneous_fee || 0,
      user_tax: serviceType.tax || 0,
      min_fare: serviceType.min_fare || 0,
      provider_profit: serviceType.provider_profit || 85,
      is_surge_hours: serviceType.surge_hours || false,
      surge_times: serviceType.surge_times || []
    };

    // 2. Calcular precio base
    let total = config.base_price;
    let breakdown = {
      base_price: config.base_price,
      distance_charge: 0,
      time_charge: 0,
      waiting_charge: 0,
      surge_multiplier: 1,
      zone_pricing: 0,
      subtotal: 0,
      tax: 0,
      miscellaneous_fee: 0,
      discount: 0,
      total: 0
    };

    // 3. Calcular cargo por distancia
    const extraDistance = Math.max(0, distance_km - config.distance_for_base_price);
    breakdown.distance_charge = extraDistance * config.price_per_unit_distance;
    total += breakdown.distance_charge;

    console.log('📏 Distance charge:', breakdown.distance_charge);

    // 4. Calcular cargo por tiempo
    breakdown.time_charge = duration_minutes * config.price_per_unit_time;
    total += breakdown.time_charge;

    console.log('⏱️ Time charge:', breakdown.time_charge);

    // 5. Calcular waiting time
    const extraWaitingTime = Math.max(0, waiting_time_minutes - config.waiting_time_start_after_minute);
    breakdown.waiting_charge = extraWaitingTime * config.price_for_waiting_time;
    total += breakdown.waiting_charge;

    console.log('⏳ Waiting charge:', breakdown.waiting_charge);

    // 6. Verificar Zone Pricing (precio fijo entre zonas)
    if (pickup_zone_id && dropoff_zone_id) {
      // TODO: Implementar zone pricing cuando se cree el modelo
      // Por ahora, usar cálculo estándar
      console.log('🗺️ Zone pricing not implemented yet');
    }

    // 7. Calcular Surge Pricing (horas pico)
    if (config.is_surge_hours && config.surge_times && config.surge_times.length > 0) {
      const checkTime = scheduled_time ? new Date(scheduled_time) : new Date();
      const dayName = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][checkTime.getDay()];
      const currentHour = checkTime.getHours();
      const currentMinute = checkTime.getMinutes();
      const currentTimeInMinutes = currentHour * 60 + currentMinute;

      console.log('🔥 Checking surge pricing for:', dayName, currentTimeInMinutes);

      for (const surge of config.surge_times) {
        if (surge.day === dayName) {
          const [startHour, startMin] = surge.start_time.split(':').map(Number);
          const [endHour, endMin] = surge.end_time.split(':').map(Number);
          const startTimeInMinutes = startHour * 60 + startMin;
          const endTimeInMinutes = endHour * 60 + endMin;

          if (currentTimeInMinutes >= startTimeInMinutes && currentTimeInMinutes <= endTimeInMinutes) {
            breakdown.surge_multiplier = surge.multiplier || 1;
            console.log('🔥 Surge pricing applied:', breakdown.surge_multiplier);
            break;
          }
        }
      }
    }

    // Aplicar surge multiplier
    if (breakdown.surge_multiplier > 1) {
      const surgeAmount = total * (breakdown.surge_multiplier - 1);
      total += surgeAmount;
      console.log('🔥 Surge amount added:', surgeAmount);
    }

    breakdown.subtotal = total;

    // 8. Aplicar User Tax y Miscellaneous Fee
    breakdown.miscellaneous_fee = config.user_miscellaneous_fee;
    breakdown.tax = (total * config.user_tax) / 100;
    total += breakdown.miscellaneous_fee + breakdown.tax;

    console.log('💵 Tax:', breakdown.tax, 'Misc fee:', breakdown.miscellaneous_fee);

    // 9. Aplicar código promocional
    if (promo_code) {
      const PromoCode = mongoose.model('promo_code');
      const promo = await PromoCode.findOne({
        code: promo_code.toUpperCase(),
        status: 'active'
      });

      if (promo) {
        const now = new Date();
        const validFrom = new Date(promo.start_date);
        const validUntil = new Date(promo.end_date);

        // Verificar validez
        if (now >= validFrom && now <= validUntil) {
          // Verificar uso máximo
          if (promo.usage_count < promo.max_usage) {
            // Verificar monto mínimo
            if (total >= (promo.min_trip_amount || 0)) {
              if (promo.type === 'percentage') {
                breakdown.discount = (total * promo.discount) / 100;
                if (promo.max_discount_amount) {
                  breakdown.discount = Math.min(breakdown.discount, promo.max_discount_amount);
                }
              } else {
                breakdown.discount = promo.discount;
              }
              total -= breakdown.discount;
              console.log('🎟️ Promo code applied:', promo_code, 'Discount:', breakdown.discount);
            }
          }
        }
      }
    }

    // 10. Aplicar tarifa mínima
    if (total < config.min_fare) {
      total = config.min_fare;
      console.log('💰 Min fare applied:', config.min_fare);
    }

    breakdown.total = Math.round(total * 100) / 100;

    // 11. Calcular ganancias del conductor
    const providerProfit = config.provider_profit / 100;
    const driverEarnings = breakdown.total * providerProfit;
    const platformFee = breakdown.total - driverEarnings;

    console.log('✅ [CalculateFare] Total fare:', breakdown.total);

    return res.json({
      success: true,
      fare: {
        ...breakdown,
        driver_earnings: Math.round(driverEarnings * 100) / 100,
        platform_fee: Math.round(platformFee * 100) / 100,
        currency: 'USD',
        provider_profit_percentage: config.provider_profit
      },
      config_used: {
        service_type_id,
        city_id,
        is_surge_hours: config.is_surge_hours,
        is_zone_pricing: !!breakdown.zone_pricing
      }
    });

  } catch (error) {
    console.error('❌ Calculate fare error:', error);
    return res.status(500).json({
      success: false,
      error: error.message || 'Failed to calculate fare'
    });
  }
};

/**
 * Estimar tarifa (versión simplificada)
 * POST /api/trips/estimate-fare
 */
exports.estimateFare = async (req, res) => {
  try {
    const {
      service_type_id,
      distance_km,
      duration_minutes
    } = req.body;

    const ServiceType = mongoose.model('service_type');
    const serviceType = await ServiceType.findById(service_type_id);

    if (!serviceType) {
      return res.status(404).json({
        success: false,
        error: 'Service type not found'
      });
    }

    // Cálculo simplificado
    let total = serviceType.base_price || 0;
    
    const extraDistance = Math.max(0, distance_km - (serviceType.base_distance || 0));
    total += extraDistance * (serviceType.price_per_unit_distance || 0);
    total += duration_minutes * (serviceType.price_per_unit_time || 0);

    // Aplicar tarifa mínima
    if (total < (serviceType.min_fare || 0)) {
      total = serviceType.min_fare;
    }

    return res.json({
      success: true,
      estimated_fare: Math.round(total * 100) / 100,
      currency: 'USD'
    });

  } catch (error) {
    console.error('❌ Estimate fare error:', error);
    return res.status(500).json({
      success: false,
      error: error.message
    });
  }
};
