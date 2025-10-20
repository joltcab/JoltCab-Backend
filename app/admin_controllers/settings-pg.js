/**
 * SETTINGS CONTROLLER - PostgreSQL Implementation
 * System configuration management
 */

const { db } = require('../../db');
const { adminSettings } = require('../../db/schema');
const { eq, sql } = require('drizzle-orm');

/**
 * GET ALL SETTINGS
 * Route: POST /admin/api/settings/list
 */
exports.get_all_settings = async (req, res) => {
  try {
    const settings = await db.select().from(adminSettings).orderBy(adminSettings.settingKey);

    // Group settings by category (based on key prefix)
    const grouped = settings.reduce((acc, setting) => {
      const category = setting.settingKey.split('_')[0] || 'general';
      if (!acc[category]) acc[category] = [];
      acc[category].push({
        key: setting.settingKey,
        value: setting.settingValue,
        description: setting.description
      });
      return acc;
    }, {});

    res.json({
      success: true,
      settings: grouped,
      total: settings.length
    });

  } catch (error) {
    console.error('Get all settings error:', error);
    res.json({ success: false, message: 'Server error' });
  }
};

/**
 * GET SETTING BY KEY
 * Route: POST /admin/api/settings/get
 */
exports.get_setting_by_key = async (req, res) => {
  try {
    const { setting_key } = req.body;

    if (!setting_key) {
      return res.json({ success: false, message: 'Setting key required' });
    }

    const setting = await db.select()
      .from(adminSettings)
      .where(eq(adminSettings.settingKey, setting_key))
      .limit(1);

    if (setting.length === 0) {
      return res.json({ success: false, message: 'Setting not found' });
    }

    res.json({
      success: true,
      setting: {
        key: setting[0].settingKey,
        value: setting[0].settingValue,
        description: setting[0].description
      }
    });

  } catch (error) {
    console.error('Get setting error:', error);
    res.json({ success: false, message: 'Server error' });
  }
};

/**
 * UPDATE SETTING
 * Route: POST /admin/api/settings/update
 */
exports.update_setting = async (req, res) => {
  try {
    const { setting_key, setting_value } = req.body;

    if (!setting_key || setting_value === undefined) {
      return res.json({ success: false, message: 'Setting key and value required' });
    }

    const updated = await db.update(adminSettings)
      .set({ settingValue: setting_value, updatedAt: new Date() })
      .where(eq(adminSettings.settingKey, setting_key))
      .returning();

    if (updated.length === 0) {
      return res.json({ success: false, message: 'Setting not found' });
    }

    res.json({
      success: true,
      message: 'Setting updated successfully',
      setting: {
        key: updated[0].settingKey,
        value: updated[0].settingValue
      }
    });

  } catch (error) {
    console.error('Update setting error:', error);
    res.json({ success: false, message: 'Server error' });
  }
};

/**
 * BULK UPDATE SETTINGS
 * Route: POST /admin/api/settings/bulk_update
 */
exports.bulk_update_settings = async (req, res) => {
  try {
    const { settings } = req.body;

    if (!settings || !Array.isArray(settings)) {
      return res.json({ success: false, message: 'Settings array required' });
    }

    const updated = [];
    for (const setting of settings) {
      if (setting.key && setting.value !== undefined) {
        const result = await db.update(adminSettings)
          .set({ settingValue: setting.value, updatedAt: new Date() })
          .where(eq(adminSettings.settingKey, setting.key))
          .returning();
        if (result.length > 0) updated.push(result[0]);
      }
    }

    res.json({
      success: true,
      message: `Updated ${updated.length} settings`,
      updated_count: updated.length
    });

  } catch (error) {
    console.error('Bulk update settings error:', error);
    res.json({ success: false, message: 'Server error' });
  }
};

module.exports = exports;
