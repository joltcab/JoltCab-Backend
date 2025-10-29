/**
 * Stripe Refund Controller
 * Portado de Base44: stripeRefund.js
 * 
 * Procesar reembolsos de pagos
 * Usado para:
 * - Cancelaciones de viajes
 * - Disputas resueltas
 * - Errores de cobro
 */

const mongoose = require('mongoose');
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);

/**
 * Procesar reembolso
 * POST /api/payments/refund
 */
exports.processRefund = async (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: 'Unauthorized'
      });
    }

    const {
      payment_intent_id,
      amount = null, // null = reembolso completo
      reason = 'requested_by_customer',
      ride_id = null
    } = req.body;

    if (!payment_intent_id) {
      return res.status(400).json({
        success: false,
        error: 'Payment intent ID required'
      });
    }

    console.log('💸 [StripeRefund] Processing refund for:', payment_intent_id);

    // 1. Verificar que el pago pertenece al usuario (o es admin)
    const Transaction = mongoose.model('transaction');
    const transaction = await Transaction.findOne({
      reference: payment_intent_id
    });

    if (!transaction) {
      return res.status(404).json({
        success: false,
        error: 'Transaction not found'
      });
    }

    if (transaction.user.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        error: 'Unauthorized'
      });
    }

    // 2. Verificar que no se haya reembolsado ya
    if (transaction.status === 'refunded') {
      return res.status(400).json({
        success: false,
        error: 'Already refunded'
      });
    }

    // 3. Crear reembolso en Stripe
    const refundData = {
      payment_intent: payment_intent_id,
      reason: reason,
      metadata: {
        user_id: transaction.user.toString(),
        ride_id: ride_id || transaction.ride_id || 'unknown',
        requested_by: req.user.email
      }
    };

    if (amount) {
      refundData.amount = Math.round(amount * 100); // Convertir a centavos
    }

    const refund = await stripe.refunds.create(refundData);

    console.log('✅ [StripeRefund] Refund created in Stripe:', refund.id);

    // 4. Actualizar transacción original
    transaction.status = 'refunded';
    await transaction.save();

    // 5. Crear registro de reembolso
    const refundTransaction = await Transaction.create({
      user: transaction.user,
      type: 'refund',
      amount: refund.amount / 100,
      currency: refund.currency.toUpperCase(),
      payment_method: 'stripe',
      status: 'completed',
      reference: refund.id,
      ride_id: ride_id || transaction.ride_id,
      description: `Refund for transaction ${transaction._id}`
    });

    console.log('✅ [StripeRefund] Refund transaction created:', refundTransaction._id);

    // 6. Actualizar wallet si es necesario
    const Wallet = mongoose.model('wallet');
    const wallet = await Wallet.findOne({ user: transaction.user });

    if (wallet) {
      wallet.balance += refund.amount / 100;
      await wallet.save();
      console.log('✅ [StripeRefund] Wallet updated');
    }

    // 7. Enviar notificación
    try {
      const Notification = mongoose.model('notification');
      await Notification.create({
        user: transaction.user,
        type: 'payment',
        title: '💸 Refund Processed',
        message: `You received a refund of $${(refund.amount / 100).toFixed(2)}`,
        data: {
          refund_id: refund.id,
          amount: refund.amount / 100
        },
        read: false
      });
      console.log('✅ [StripeRefund] Notification sent');
    } catch (notifError) {
      console.error('⚠️ Error sending notification:', notifError);
    }

    return res.json({
      success: true,
      refund: {
        id: refund.id,
        amount: refund.amount / 100,
        currency: refund.currency.toUpperCase(),
        status: refund.status,
        reason: refund.reason
      },
      transaction_id: refundTransaction._id
    });

  } catch (error) {
    console.error('❌ Stripe refund error:', error);
    return res.status(500).json({
      success: false,
      error: error.message || 'Failed to process refund'
    });
  }
};
