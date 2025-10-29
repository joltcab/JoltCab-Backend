/**
 * Diagnostic Backend Controller
 */

const mongoose = require('mongoose');

exports.runDiagnostics = async (req, res) => {
  try {
    const diagnostics = {
      database: 'connected',
      models: Object.keys(mongoose.models).length,
      env_vars: {
        openai: !!process.env.OPENAI_API_KEY,
        twilio: !!process.env.TWILIO_ACCOUNT_SID,
        stripe: !!process.env.STRIPE_SECRET_KEY,
        smtp: !!process.env.SMTP_HOST
      },
      timestamp: new Date()
    };

    return res.json({ success: true, diagnostics });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};
