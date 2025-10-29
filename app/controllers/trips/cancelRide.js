/**
 * Cancel Ride Controller
 * Portado de Base44: cancelRide.js
 * 
 * Cancelar viaje con lógica de fees y reembolsos
 * Reglas:
 * - Pasajero cancela antes de 5 min: Sin cargo
 * - Pasajero cancela después de 5 min: Cargo de cancelación
 * - Conductor cancela: Sin cargo al pasajero
 */

const mongoose = require('mongoose');

/**
 * Cancelar viaje
 * POST /api/trips/cancel-ride
 */
exports.cancelRide = async (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: 'Unauthorized'
      });
    }

    const { ride_id, reason, reason_text = null } = req.body;

    if (!ride_id || !reason) {
      return res.status(400).json({
        success: false,
        error: 'Missing required fields'
      });
    }

    console.log('❌ [CancelRide] Cancelling ride:', ride_id);

    // 1. Obtener viaje
    const Request = mongoose.model('request');
    const ride = await Request.findById(ride_id)
      .populate('user')
      .populate('provider');

    if (!ride) {
      return res.status(404).json({
        success: false,
        error: 'Ride not found'
      });
    }

    // 2. Verificar permisos
    const isPassenger = ride.user._id.toString() === req.user.id;
    const isDriver = ride.provider && ride.provider.user.toString() === req.user.id;
    const isAdmin = req.user.role === 'admin';

    if (!isPassenger && !isDriver && !isAdmin) {
      return res.status(403).json({
        success: false,
        error: 'Not authorized to cancel this ride'
      });
    }

    // 3. Verificar que el viaje puede ser cancelado
    if (ride.is_trip_completed) {
      return res.status(400).json({
        success: false,
        error: 'Cannot cancel completed ride'
      });
    }

    if (ride.is_trip_cancelled) {
      return res.status(400).json({
        success: false,
        error: 'Ride already cancelled'
      });
    }

    // 4. Determinar quién cancela
    let cancelledBy = 'passenger';
    if (isDriver) cancelledBy = 'driver';
    if (isAdmin && !isPassenger && !isDriver) cancelledBy = 'admin';

    // 5. Calcular tiempo desde la solicitud
    const requestTime = new Date(ride.created_at);
    const now = new Date();
    const minutesSinceRequest = (now - requestTime) / 1000 / 60;

    // 6. Determinar fee de cancelación
    let cancellationFee = 0;
    let refundAmount = 0;

    if (cancelledBy === 'passenger') {
      // Reglas de cancelación:
      // - Antes de 5 min: Sin cargo
      // - Después de 5 min: Fee de cancelación
      
      if (minutesSinceRequest > 5) {
        const ServiceType = mongoose.model('service_type');
        const serviceType = await ServiceType.findById(ride.service_type);
        cancellationFee = serviceType?.cancellation_fee || 5;
      }
    } else if (cancelledBy === 'driver' || cancelledBy === 'system') {
      // Si cancela el conductor, reembolsar
      refundAmount = ride.total || 0;
    }

    console.log('💰 [CancelRide] Cancellation fee:', cancellationFee, 'Refund:', refundAmount);

    // 7. Actualizar estado del viaje
    ride.is_trip_cancelled = 1;
    ride.cancel_reason = reason;
    ride.cancel_reason_text = reason_text;
    ride.cancelled_by = cancelledBy;
    ride.cancelled_at = new Date();
    ride.cancellation_fee = cancellationFee;
    await ride.save();

    // 8. Liberar al conductor si estaba asignado
    if (ride.provider) {
      const Provider = mongoose.model('provider');
      await Provider.findByIdAndUpdate(ride.provider._id, {
        is_available: 1,
        is_trip: []
      });
      console.log('✅ [CancelRide] Driver freed');
    }

    // 9. Notificar a las partes
    try {
      const Notification = mongoose.model('notification');
      
      // Notificar al pasajero
      await Notification.create({
        user: ride.user._id,
        type: 'ride_cancelled',
        title: '❌ Ride Cancelled',
        message: cancelledBy === 'passenger'
          ? `You cancelled your ride.${cancellationFee > 0 ? ` Cancellation fee: $${cancellationFee.toFixed(2)}` : ''}`
          : `Your ride was cancelled by the ${cancelledBy}.${refundAmount > 0 ? ` Refund: $${refundAmount.toFixed(2)}` : ''}`,
        data: { ride_id: ride._id },
        read: false
      });

      // Notificar al conductor si aplica
      if (ride.provider && cancelledBy !== 'driver') {
        await Notification.create({
          user: ride.provider.user,
          type: 'ride_cancelled',
          title: '❌ Ride Cancelled',
          message: `Ride was cancelled by the ${cancelledBy}.`,
          data: { ride_id: ride._id },
          read: false
        });
      }

      console.log('✅ [CancelRide] Notifications sent');
    } catch (notifError) {
      console.error('⚠️ Error sending notifications:', notifError);
    }

    console.log('✅ [CancelRide] Ride cancelled successfully');

    return res.json({
      success: true,
      cancellation: {
        ride_id: ride._id,
        cancelled_by: cancelledBy,
        reason,
        cancellation_fee: cancellationFee,
        refund_amount: refundAmount,
        time_since_request_minutes: Math.round(minutesSinceRequest)
      },
      ride_status: 'cancelled'
    });

  } catch (error) {
    console.error('❌ Cancel ride error:', error);
    return res.status(500).json({
      success: false,
      error: error.message || 'Failed to cancel ride'
    });
  }
};
