/**
 * Bank Transfer Controller
 */

const mongoose = require('mongoose');

exports.requestBankTransfer = async (req, res) => {
  try {
    if (!req.user) return res.status(401).json({ success: false, error: 'Unauthorized' });

    const { amount, bank_account } = req.body;
    if (!amount || !bank_account) return res.status(400).json({ success: false, error: 'Amount and bank account required' });

    const Wallet = mongoose.model('wallet');
    const wallet = await Wallet.findOne({ user: req.user.id });
    
    if (!wallet || wallet.balance < amount) {
      return res.status(400).json({ success: false, error: 'Insufficient funds' });
    }

    const BankTransfer = mongoose.model('bank_transfer');
    const transfer = await BankTransfer.create({
      user: req.user.id,
      amount,
      bank_account,
      status: 'pending',
      requested_at: new Date()
    });

    wallet.balance -= amount;
    await wallet.save();

    return res.json({ success: true, transfer: { id: transfer._id, amount, status: 'pending' } });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};

exports.getTransferHistory = async (req, res) => {
  try {
    if (!req.user) return res.status(401).json({ success: false, error: 'Unauthorized' });

    const BankTransfer = mongoose.model('bank_transfer');
    const transfers = await BankTransfer.find({ user: req.user.id }).sort({ requested_at: -1 });

    return res.json({ success: true, transfers });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};
