/**
 * Process Payment Controller
 */

const mongoose = require('mongoose');
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);

exports.processPayment = async (req, res) => {
  try {
    if (!req.user) return res.status(401).json({ success: false, error: 'Unauthorized' });

    const { ride_id, amount, payment_method = 'stripe' } = req.body;
    if (!ride_id || !amount) return res.status(400).json({ success: false, error: 'Ride ID and amount required' });

    const Request = mongoose.model('request');
    const ride = await Request.findById(ride_id);
    if (!ride) return res.status(404).json({ success: false, error: 'Ride not found' });

    if (payment_method === 'stripe') {
      const paymentIntent = await stripe.paymentIntents.create({
        amount: Math.round(amount * 100),
        currency: 'usd',
        metadata: { ride_id, user_id: req.user.id }
      });

      ride.payment_intent_id = paymentIntent.id;
      ride.payment_status = 'processing';
      await ride.save();

      return res.json({ success: true, payment_intent: paymentIntent.client_secret });
    } else if (payment_method === 'wallet') {
      const Wallet = mongoose.model('wallet');
      const wallet = await Wallet.findOne({ user: req.user.id });
      
      if (!wallet || wallet.balance < amount) {
        return res.status(400).json({ success: false, error: 'Insufficient funds' });
      }

      wallet.balance -= amount;
      await wallet.save();

      ride.payment_status = 'completed';
      ride.payment_method = 'wallet';
      await ride.save();

      return res.json({ success: true, message: 'Payment processed from wallet' });
    }

    return res.status(400).json({ success: false, error: 'Invalid payment method' });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};
