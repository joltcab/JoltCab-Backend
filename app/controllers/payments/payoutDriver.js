/**
 * Payout Driver Controller
 */

const mongoose = require('mongoose');
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);

exports.payoutDriver = async (req, res) => {
  try {
    const { driver_id, amount } = req.body;
    if (!driver_id || !amount) return res.status(400).json({ success: false, error: 'Driver ID and amount required' });

    const Provider = mongoose.model('provider');
    const driver = await Provider.findById(driver_id);
    if (!driver) return res.status(404).json({ success: false, error: 'Driver not found' });

    if (driver.stripe_account_id) {
      const transfer = await stripe.transfers.create({
        amount: Math.round(amount * 100),
        currency: 'usd',
        destination: driver.stripe_account_id,
        metadata: { driver_id }
      });

      const Transaction = mongoose.model('transaction');
      await Transaction.create({
        user: driver.user,
        type: 'payout',
        amount,
        currency: 'USD',
        payment_method: 'stripe',
        status: 'completed',
        reference: transfer.id
      });

      return res.json({ success: true, transfer_id: transfer.id, amount });
    }

    return res.status(400).json({ success: false, error: 'Driver has no Stripe account' });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};
