/**
 * REFERRALS ROUTES - With PostgreSQL Feature Flag
 */

const featureFlags = require('../config/feature-flags');
const referralsPg = require('../controllers/referrals-pg');

module.exports = function(app) {
  
  app.post('/api/referral/generate', (req, res) => {
    if (featureFlags.usesPostgreSQL('REFERRALS_PG')) {
      return referralsPg.generate_referral_code(req, res);
    }
    res.json({ success: false, message: 'Referrals require PostgreSQL. Set FEATURE_REFERRALS_PG=true in .env' });
  });

  app.post('/api/referral/apply', (req, res) => {
    if (featureFlags.usesPostgreSQL('REFERRALS_PG')) {
      return referralsPg.apply_referral_code(req, res);
    }
    res.json({ success: false, message: 'Referrals require PostgreSQL. Set FEATURE_REFERRALS_PG=true in .env' });
  });

  app.post('/api/referral/stats', (req, res) => {
    if (featureFlags.usesPostgreSQL('REFERRALS_PG')) {
      return referralsPg.get_referral_stats(req, res);
    }
    res.json({ success: false, message: 'Referrals require PostgreSQL. Set FEATURE_REFERRALS_PG=true in .env' });
  });

  app.post('/api/referral/validate', (req, res) => {
    if (featureFlags.usesPostgreSQL('REFERRALS_PG')) {
      return referralsPg.validate_referral_code(req, res);
    }
    res.json({ success: false, message: 'Referrals require PostgreSQL. Set FEATURE_REFERRALS_PG=true in .env' });
  });

};
