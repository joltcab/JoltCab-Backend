/**
 * Notification Triggers Controller
 */

const mongoose = require('mongoose');

exports.createTrigger = async (req, res) => {
  try {
    if (!req.user || req.user.role !== 'admin') return res.status(403).json({ success: false, error: 'Admin only' });

    const { event, template, conditions } = req.body;
    const Trigger = mongoose.model('notification_trigger');
    const trigger = await Trigger.create({ event, template, conditions, created_by: req.user.id, is_active: true });

    return res.json({ success: true, trigger });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};

exports.listTriggers = async (req, res) => {
  try {
    const Trigger = mongoose.model('notification_trigger');
    const triggers = await Trigger.find();

    return res.json({ success: true, triggers });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};
