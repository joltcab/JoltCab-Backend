/**
 * Seed Email Templates Controller
 */

const mongoose = require('mongoose');

exports.seedEmailTemplates = async (req, res) => {
  try {
    const EmailTemplate = mongoose.model('email_template');

    const templates = [
      { name: 'welcome', subject: 'Welcome to JoltCab!', body: '<h1>Welcome!</h1><p>Thanks for joining JoltCab.</p>' },
      { name: 'ride_confirmed', subject: 'Ride Confirmed', body: '<h1>Your ride is confirmed!</h1>' },
      { name: 'ride_completed', subject: 'Ride Completed', body: '<h1>Thanks for riding with us!</h1>' },
      { name: 'password_reset', subject: 'Reset Your Password', body: '<h1>Reset your password</h1><p>Click the link below.</p>' }
    ];

    for (const template of templates) {
      await EmailTemplate.findOneAndUpdate({ name: template.name }, template, { upsert: true });
    }

    return res.json({ success: true, message: 'Email templates seeded', count: templates.length });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};
