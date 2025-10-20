/**
 * SETTINGS CONTROLLER - PostgreSQL/Drizzle Migration Examples
 * 
 * This file demonstrates migration of 5 settings management functions:
 * 1. get_all_settings - Get all system settings
 * 2. get_setting_by_key - Get specific setting value
 * 3. update_setting - Update setting value
 * 4. bulk_update_settings - Update multiple settings at once
 * 5. get_notification_settings - Get admin notification preferences
 * 
 * Pattern: System configuration and admin preferences
 */

const { db } = require('../db');
const { 
  adminSettings, adminNotificationSettings, admins
} = require('../db/schema');
const { eq, sql, inArray } = require('drizzle-orm');

/**
 * GET ALL SETTINGS
 * 
 * Get all system settings (grouped by category if needed)
 */
exports.get_all_settings = async (req, res) => {
  try {
    const { editable_only } = req.body;

    let query = db
      .select()
      .from(adminSettings);

    // Filter only editable settings if requested
    if (editable_only) {
      query = query.where(eq(adminSettings.isEditable, 1));
    }

    const settings = await query.orderBy(adminSettings.settingKey);

    // Group settings by prefix for better organization
    const grouped = {};
    settings.forEach(setting => {
      const key = setting.settingKey;
      const category = key.split('_')[0] || 'general'; // e.g., 'payment_stripe_key' → 'payment'
      
      if (!grouped[category]) {
        grouped[category] = [];
      }
      
      grouped[category].push({
        key: setting.settingKey,
        value: setting.settingValue,
        type: setting.settingType,
        description: setting.description,
        is_editable: setting.isEditable === 1,
        updated_at: setting.updatedAt
      });
    });

    res.json({
      success: true,
      total: settings.length,
      settings_by_category: grouped,
      settings: settings.map(s => ({
        key: s.settingKey,
        value: s.settingValue,
        type: s.settingType,
        description: s.description,
        is_editable: s.isEditable === 1
      }))
    });

  } catch (error) {
    console.error('Get all settings error:', error);
    res.json({
      success: false,
      message: 'Server error while fetching settings'
    });
  }
};

/**
 * GET SETTING BY KEY
 * 
 * Get a specific setting value by key
 */
exports.get_setting_by_key = async (req, res) => {
  try {
    const { setting_key } = req.body;

    if (!setting_key) {
      return res.json({
        success: false,
        message: 'Setting key required'
      });
    }

    const setting = await db
      .select()
      .from(adminSettings)
      .where(eq(adminSettings.settingKey, setting_key))
      .limit(1);

    if (setting.length === 0) {
      return res.json({
        success: false,
        message: 'Setting not found'
      });
    }

    res.json({
      success: true,
      setting: {
        key: setting[0].settingKey,
        value: setting[0].settingValue,
        type: setting[0].settingType,
        description: setting[0].description,
        is_editable: setting[0].isEditable === 1,
        updated_at: setting[0].updatedAt
      }
    });

  } catch (error) {
    console.error('Get setting error:', error);
    res.json({
      success: false,
      message: 'Server error while fetching setting'
    });
  }
};

/**
 * UPDATE SETTING
 * 
 * Update a single setting value
 */
exports.update_setting = async (req, res) => {
  try {
    const { setting_key, setting_value } = req.body;

    if (!setting_key || setting_value === undefined) {
      return res.json({
        success: false,
        message: 'Setting key and value are required'
      });
    }

    // Check if setting exists and is editable
    const existing = await db
      .select()
      .from(adminSettings)
      .where(eq(adminSettings.settingKey, setting_key))
      .limit(1);

    if (existing.length === 0) {
      return res.json({
        success: false,
        message: 'Setting not found'
      });
    }

    if (existing[0].isEditable !== 1) {
      return res.json({
        success: false,
        message: 'This setting is not editable'
      });
    }

    // Update setting
    const updated = await db
      .update(adminSettings)
      .set({
        settingValue: setting_value.toString(),
        updatedAt: new Date()
      })
      .where(eq(adminSettings.settingKey, setting_key))
      .returning();

    res.json({
      success: true,
      message: 'Setting updated successfully',
      setting: {
        key: updated[0].settingKey,
        value: updated[0].settingValue,
        updated_at: updated[0].updatedAt
      }
    });

  } catch (error) {
    console.error('Update setting error:', error);
    res.json({
      success: false,
      message: 'Server error while updating setting'
    });
  }
};

/**
 * BULK UPDATE SETTINGS
 * 
 * Update multiple settings at once
 */
exports.bulk_update_settings = async (req, res) => {
  try {
    const { settings } = req.body;

    if (!settings || !Array.isArray(settings) || settings.length === 0) {
      return res.json({
        success: false,
        message: 'Settings array required'
      });
    }

    const updatePromises = [];
    const results = { updated: [], failed: [] };

    for (const setting of settings) {
      const { key, value } = setting;

      if (!key || value === undefined) {
        results.failed.push({
          key: key,
          reason: 'Missing key or value'
        });
        continue;
      }

      try {
        // Check if editable
        const existing = await db
          .select()
          .from(adminSettings)
          .where(eq(adminSettings.settingKey, key))
          .limit(1);

        if (existing.length === 0) {
          results.failed.push({
            key: key,
            reason: 'Setting not found'
          });
          continue;
        }

        if (existing[0].isEditable !== 1) {
          results.failed.push({
            key: key,
            reason: 'Setting is not editable'
          });
          continue;
        }

        // Update
        await db
          .update(adminSettings)
          .set({
            settingValue: value.toString(),
            updatedAt: new Date()
          })
          .where(eq(adminSettings.settingKey, key));

        results.updated.push(key);

      } catch (error) {
        results.failed.push({
          key: key,
          reason: error.message
        });
      }
    }

    res.json({
      success: true,
      message: `Updated ${results.updated.length} settings, ${results.failed.length} failed`,
      updated_count: results.updated.length,
      failed_count: results.failed.length,
      updated: results.updated,
      failed: results.failed
    });

  } catch (error) {
    console.error('Bulk update settings error:', error);
    res.json({
      success: false,
      message: 'Server error while updating settings'
    });
  }
};

/**
 * GET NOTIFICATION SETTINGS
 * 
 * Get admin notification preferences
 */
exports.get_notification_settings = async (req, res) => {
  try {
    const { admin_id } = req.body;

    if (!admin_id) {
      return res.json({
        success: false,
        message: 'Admin ID required'
      });
    }

    // Get or create notification settings
    let settings = await db
      .select()
      .from(adminNotificationSettings)
      .where(eq(adminNotificationSettings.adminId, admin_id))
      .limit(1);

    // If no settings exist, create default ones
    if (settings.length === 0) {
      const defaultSettings = {
        new_user: true,
        new_provider: true,
        new_trip: true,
        provider_approved: true,
        provider_rejected: true,
        trip_cancelled: true,
        payment_received: true,
        document_uploaded: true,
        problem_reported: true,
        trip_completed: false,
        provider_offline: true,
        low_wallet_balance: false
      };

      const created = await db
        .insert(adminNotificationSettings)
        .values({
          adminId: admin_id,
          enabledNotifications: defaultSettings
        })
        .returning();

      settings = created;
    }

    res.json({
      success: true,
      admin_id: admin_id,
      notification_settings: settings[0].enabledNotifications
    });

  } catch (error) {
    console.error('Get notification settings error:', error);
    res.json({
      success: false,
      message: 'Server error while fetching notification settings'
    });
  }
};

/**
 * UPDATE NOTIFICATION SETTINGS
 * 
 * Update admin notification preferences
 */
exports.update_notification_settings = async (req, res) => {
  try {
    const { admin_id, notification_settings } = req.body;

    if (!admin_id || !notification_settings) {
      return res.json({
        success: false,
        message: 'Admin ID and notification settings required'
      });
    }

    // Check if settings exist
    const existing = await db
      .select()
      .from(adminNotificationSettings)
      .where(eq(adminNotificationSettings.adminId, admin_id))
      .limit(1);

    let updated;

    if (existing.length === 0) {
      // Create new settings
      updated = await db
        .insert(adminNotificationSettings)
        .values({
          adminId: admin_id,
          enabledNotifications: notification_settings
        })
        .returning();
    } else {
      // Update existing settings
      updated = await db
        .update(adminNotificationSettings)
        .set({
          enabledNotifications: notification_settings
        })
        .where(eq(adminNotificationSettings.adminId, admin_id))
        .returning();
    }

    res.json({
      success: true,
      message: 'Notification settings updated successfully',
      notification_settings: updated[0].enabledNotifications
    });

  } catch (error) {
    console.error('Update notification settings error:', error);
    res.json({
      success: false,
      message: 'Server error while updating notification settings'
    });
  }
};
