/**
 * Transaction History Controller
 */

const mongoose = require('mongoose');

exports.getTransactionHistory = async (req, res) => {
  try {
    if (!req.user) return res.status(401).json({ success: false, error: 'Unauthorized' });

    const { limit = 50, skip = 0, type } = req.query;
    const Transaction = mongoose.model('transaction');
    
    const query = { user: req.user.id };
    if (type) query.type = type;

    const transactions = await Transaction.find(query)
      .sort({ created_at: -1 })
      .limit(parseInt(limit))
      .skip(parseInt(skip));

    const total = await Transaction.countDocuments(query);

    return res.json({ success: true, transactions, total, limit: parseInt(limit), skip: parseInt(skip) });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};

exports.getTransactionById = async (req, res) => {
  try {
    if (!req.user) return res.status(401).json({ success: false, error: 'Unauthorized' });

    const { transaction_id } = req.params;
    const Transaction = mongoose.model('transaction');
    const transaction = await Transaction.findOne({ _id: transaction_id, user: req.user.id });

    if (!transaction) return res.status(404).json({ success: false, error: 'Transaction not found' });

    return res.json({ success: true, transaction });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};
