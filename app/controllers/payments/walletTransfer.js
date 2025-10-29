/**
 * Wallet Transfer Controller
 * Portado de Base44: walletTransfer.js
 */

const mongoose = require('mongoose');

exports.walletTransfer = async (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({ success: false, error: 'Unauthorized' });
    }

    const { to_email, amount, description = 'Wallet transfer', ride_id = null } = req.body;

    if (!to_email || !amount || amount <= 0) {
      return res.status(400).json({ success: false, error: 'Recipient email and valid amount required' });
    }

    console.log('💸 [WalletTransfer] Transfer:', amount, 'to', to_email);

    const Wallet = mongoose.model('wallet');
    let fromWallet = await Wallet.findOne({ user: req.user.id });

    if (!fromWallet || fromWallet.balance < amount) {
      return res.status(400).json({ success: false, error: 'Insufficient funds' });
    }

    const User = mongoose.model('user');
    const toUser = await User.findOne({ email: to_email });
    if (!toUser) return res.status(404).json({ success: false, error: 'Recipient not found' });

    let toWallet = await Wallet.findOne({ user: toUser._id });
    if (!toWallet) {
      toWallet = await Wallet.create({ user: toUser._id, balance: 0, currency: 'USD' });
    }

    fromWallet.balance -= amount;
    toWallet.balance += amount;
    await fromWallet.save();
    await toWallet.save();

    const Transaction = mongoose.model('transaction');
    await Transaction.create({
      user: req.user.id, type: 'withdrawal', amount: -amount, currency: 'USD',
      payment_method: 'wallet', status: 'completed', reference: `transfer_out_${Date.now()}`,
      ride_id, description: `Transfer to ${to_email}: ${description}`
    });

    await Transaction.create({
      user: toUser._id, type: 'deposit', amount, currency: 'USD',
      payment_method: 'wallet', status: 'completed', reference: `transfer_in_${Date.now()}`,
      ride_id, description: `Transfer from ${req.user.email}: ${description}`
    });

    console.log('✅ [WalletTransfer] Completed');

    return res.json({
      success: true,
      transfer: { from: req.user.email, to: to_email, amount, new_sender_balance: fromWallet.balance, new_recipient_balance: toWallet.balance }
    });
  } catch (error) {
    console.error('❌ Wallet transfer error:', error);
    return res.status(500).json({ success: false, error: error.message });
  }
};
