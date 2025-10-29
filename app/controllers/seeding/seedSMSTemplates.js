/**
 * Seed SMS Templates Controller
 */

const mongoose = require('mongoose');

exports.seedSMSTemplates = async (req, res) => {
  try {
    const SMSTemplate = mongoose.model('sms_template');

    const templates = [
      { name: 'ride_confirmed', message: 'Your JoltCab ride is confirmed! Driver arriving in {{eta}} minutes.' },
      { name: 'driver_arrived', message: 'Your driver has arrived!' },
      { name: 'ride_completed', message: 'Thanks for riding with JoltCab! Total: ${{amount}}' },
      { name: 'verification_code', message: 'Your JoltCab verification code is: {{code}}' }
    ];

    for (const template of templates) {
      await SMSTemplate.findOneAndUpdate({ name: template.name }, template, { upsert: true });
    }

    return res.json({ success: true, message: 'SMS templates seeded', count: templates.length });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};
