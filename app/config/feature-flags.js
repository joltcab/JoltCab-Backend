/**
 * FEATURE FLAGS FOR POSTGRESQL MIGRATION
 */

const USE_POSTGRESQL = process.env.USE_POSTGRESQL === 'true';

module.exports = {
  USE_POSTGRESQL,
  features: {
    REPORTS_PG: process.env.FEATURE_REPORTS_PG === 'true' || USE_POSTGRESQL,
    REFERRALS_PG: process.env.FEATURE_REFERRALS_PG === 'true' || USE_POSTGRESQL,
    SUPPORT_PG: process.env.FEATURE_SUPPORT_PG === 'true' || USE_POSTGRESQL,
    NOTIFICATIONS_PG: process.env.FEATURE_NOTIFICATIONS_PG === 'true' || USE_POSTGRESQL,
    SETTINGS_PG: process.env.FEATURE_SETTINGS_PG === 'true' || USE_POSTGRESQL
  },
  usesPostgreSQL(featureName) {
    return this.features[featureName] || false;
  }
};
