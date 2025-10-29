/**
 * Stripe Payment Controller
 * Portado de Base44: stripePaymentIntent.js
 * 
 * Maneja pagos con Stripe:
 * - Top-up de wallet
 * - Pago directo de viaje
 * - Pre-autorización de pago
 */

const mongoose = require('mongoose');
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);

/**
 * Crear Payment Intent
 * POST /api/payments/create-intent
 */
exports.createPaymentIntent = async (req, res) => {
  try {
    // Usuario debe estar autenticado
    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: 'Unauthorized'
      });
    }

    const {
      amount,
      currency = 'usd',
      payment_method_id = null,
      save_payment_method = false,
      ride_id = null,
      description = 'JoltCab Payment'
    } = req.body;

    console.log('💳 [CreatePaymentIntent] Creating payment intent:', {
      amount,
      currency,
      user: req.user.email,
      ride_id
    });

    // Validación
    if (!amount || amount <= 0) {
      return res.status(400).json({
        success: false,
        error: 'Invalid amount'
      });
    }

    // 1. Obtener usuario
    const User = mongoose.model('user');
    const user = await User.findById(req.user.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'User not found'
      });
    }

    // 2. Obtener o crear Stripe Customer
    let stripeCustomerId = user.stripe_customer_id;

    if (!stripeCustomerId) {
      console.log('📝 [CreatePaymentIntent] Creating Stripe customer...');
      
      const customer = await stripe.customers.create({
        email: user.email,
        name: user.name,
        metadata: {
          user_id: user._id.toString(),
          user_email: user.email,
          app: 'joltcab'
        }
      });

      stripeCustomerId = customer.id;

      // Guardar Stripe Customer ID
      user.stripe_customer_id = stripeCustomerId;
      await user.save();

      console.log('✅ [CreatePaymentIntent] Stripe customer created:', stripeCustomerId);
    }

    // 3. Crear Payment Intent
    const paymentIntentData = {
      amount: Math.round(amount * 100), // Convertir a centavos
      currency: currency.toLowerCase(),
      customer: stripeCustomerId,
      description: description,
      metadata: {
        user_id: user._id.toString(),
        user_email: user.email,
        ride_id: ride_id || 'wallet_topup',
        app: 'joltcab'
      }
    };

    // Si hay método de pago específico, usarlo
    if (payment_method_id) {
      paymentIntentData.payment_method = payment_method_id;
      paymentIntentData.confirm = true;
      paymentIntentData.return_url = `${process.env.FRONTEND_URL || 'http://localhost:3000'}/payment-success`;
    }

    // Si se debe guardar el método de pago
    if (save_payment_method) {
      paymentIntentData.setup_future_usage = 'off_session';
    }

    const paymentIntent = await stripe.paymentIntents.create(paymentIntentData);

    console.log('✅ [CreatePaymentIntent] Payment intent created:', paymentIntent.id);

    // 4. Crear registro de transacción
    const Transaction = mongoose.model('transaction');
    const transaction = await Transaction.create({
      user: user._id,
      type: ride_id ? 'ride_payment' : 'deposit',
      amount: amount,
      currency: currency.toUpperCase(),
      payment_method: 'stripe',
      status: 'pending',
      reference: paymentIntent.id,
      ride_id: ride_id,
      description: description
    });

    console.log('✅ [CreatePaymentIntent] Transaction created:', transaction._id);

    return res.json({
      success: true,
      payment_intent: {
        id: paymentIntent.id,
        client_secret: paymentIntent.client_secret,
        status: paymentIntent.status,
        amount: amount,
        currency: currency
      },
      transaction_id: transaction._id,
      requires_action: paymentIntent.status === 'requires_action',
      next_action_url: paymentIntent.next_action?.redirect_to_url?.url
    });

  } catch (error) {
    console.error('❌ Create payment intent error:', error);
    return res.status(500).json({
      success: false,
      error: error.message || 'Failed to create payment intent'
    });
  }
};

/**
 * Confirmar pago
 * POST /api/payments/confirm
 */
exports.confirmPayment = async (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: 'Unauthorized'
      });
    }

    const { payment_intent_id } = req.body;

    if (!payment_intent_id) {
      return res.status(400).json({
        success: false,
        error: 'Payment intent ID required'
      });
    }

    console.log('✅ [ConfirmPayment] Confirming payment:', payment_intent_id);

    // Obtener payment intent de Stripe
    const paymentIntent = await stripe.paymentIntents.retrieve(payment_intent_id);

    // Actualizar transacción
    const Transaction = mongoose.model('transaction');
    const transaction = await Transaction.findOneAndUpdate(
      { reference: payment_intent_id },
      {
        status: paymentIntent.status === 'succeeded' ? 'completed' : 'failed',
        updated_at: new Date()
      },
      { new: true }
    );

    if (!transaction) {
      return res.status(404).json({
        success: false,
        error: 'Transaction not found'
      });
    }

    // Si el pago fue exitoso y es un top-up, actualizar wallet
    if (paymentIntent.status === 'succeeded' && transaction.type === 'deposit') {
      const Wallet = mongoose.model('wallet');
      await Wallet.findOneAndUpdate(
        { user: req.user.id },
        {
          $inc: { balance: transaction.amount }
        },
        { upsert: true }
      );
      console.log('✅ [ConfirmPayment] Wallet updated');
    }

    console.log('✅ [ConfirmPayment] Payment confirmed');

    return res.json({
      success: true,
      payment_status: paymentIntent.status,
      transaction
    });

  } catch (error) {
    console.error('❌ Confirm payment error:', error);
    return res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

/**
 * Webhook de Stripe
 * POST /api/payments/stripe-webhook
 */
exports.stripeWebhook = async (req, res) => {
  try {
    const sig = req.headers['stripe-signature'];
    const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

    let event;

    try {
      event = stripe.webhooks.constructEvent(req.rawBody, sig, webhookSecret);
    } catch (err) {
      console.error('❌ Webhook signature verification failed:', err.message);
      return res.status(400).send(`Webhook Error: ${err.message}`);
    }

    console.log('📨 [StripeWebhook] Event received:', event.type);

    // Manejar el evento
    switch (event.type) {
      case 'payment_intent.succeeded':
        const paymentIntent = event.data.object;
        await handlePaymentSuccess(paymentIntent);
        break;

      case 'payment_intent.payment_failed':
        const failedPayment = event.data.object;
        await handlePaymentFailure(failedPayment);
        break;

      case 'customer.created':
        console.log('✅ Customer created:', event.data.object.id);
        break;

      default:
        console.log(`⚠️ Unhandled event type: ${event.type}`);
    }

    return res.json({ received: true });

  } catch (error) {
    console.error('❌ Stripe webhook error:', error);
    return res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

/**
 * Manejar pago exitoso
 */
async function handlePaymentSuccess(paymentIntent) {
  try {
    console.log('✅ [HandlePaymentSuccess] Processing payment:', paymentIntent.id);

    const Transaction = mongoose.model('transaction');
    const transaction = await Transaction.findOneAndUpdate(
      { reference: paymentIntent.id },
      {
        status: 'completed',
        updated_at: new Date()
      },
      { new: true }
    );

    if (!transaction) {
      console.error('❌ Transaction not found for payment intent:', paymentIntent.id);
      return;
    }

    // Si es un top-up, actualizar wallet
    if (transaction.type === 'deposit') {
      const Wallet = mongoose.model('wallet');
      await Wallet.findOneAndUpdate(
        { user: transaction.user },
        {
          $inc: { balance: transaction.amount }
        },
        { upsert: true }
      );
      console.log('✅ Wallet updated for user:', transaction.user);
    }

    // Si es pago de viaje, actualizar estado del viaje
    if (transaction.ride_id) {
      const Request = mongoose.model('request');
      await Request.findByIdAndUpdate(transaction.ride_id, {
        payment_status: 'paid',
        payment_method: 'stripe'
      });
      console.log('✅ Ride payment status updated:', transaction.ride_id);
    }

    // Enviar notificación al usuario
    // TODO: Implementar notificación

  } catch (error) {
    console.error('❌ Error handling payment success:', error);
  }
}

/**
 * Manejar pago fallido
 */
async function handlePaymentFailure(paymentIntent) {
  try {
    console.log('❌ [HandlePaymentFailure] Processing failed payment:', paymentIntent.id);

    const Transaction = mongoose.model('transaction');
    await Transaction.findOneAndUpdate(
      { reference: paymentIntent.id },
      {
        status: 'failed',
        error_message: paymentIntent.last_payment_error?.message,
        updated_at: new Date()
      }
    );

    // Enviar notificación al usuario
    // TODO: Implementar notificación

  } catch (error) {
    console.error('❌ Error handling payment failure:', error);
  }
}

/**
 * Obtener métodos de pago guardados
 * GET /api/payments/payment-methods
 */
exports.getPaymentMethods = async (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: 'Unauthorized'
      });
    }

    const User = mongoose.model('user');
    const user = await User.findById(req.user.id);

    if (!user || !user.stripe_customer_id) {
      return res.json({
        success: true,
        payment_methods: []
      });
    }

    const paymentMethods = await stripe.paymentMethods.list({
      customer: user.stripe_customer_id,
      type: 'card'
    });

    return res.json({
      success: true,
      payment_methods: paymentMethods.data.map(pm => ({
        id: pm.id,
        brand: pm.card.brand,
        last4: pm.card.last4,
        exp_month: pm.card.exp_month,
        exp_year: pm.card.exp_year
      }))
    });

  } catch (error) {
    console.error('❌ Get payment methods error:', error);
    return res.status(500).json({
      success: false,
      error: error.message
    });
  }
};
