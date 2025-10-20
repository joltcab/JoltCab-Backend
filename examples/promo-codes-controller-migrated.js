/**
 * PROMO CODES CONTROLLER - PostgreSQL/Drizzle Migration Examples
 * 
 * This file demonstrates migration of 5 promo code management functions:
 * 1. create_promo_code - Create new promo code
 * 2. list_promo_codes - List all promo codes
 * 3. update_promo_code - Update existing promo code
 * 4. delete_promo_code - Deactivate promo code
 * 5. get_promo_usage_stats - Get usage statistics
 * 
 * Pattern: Admin management of promotional campaigns
 */

const { db } = require('../db');
const { promoCodes, userPromoUsed, trips } = require('../db/schema');
const { 
  findPromoCodeByCode,
  generateUniqueIdForTable 
} = require('../db/auth-helpers');
const { eq, and, desc, sql } = require('drizzle-orm');

/**
 * CREATE PROMO CODE
 * 
 * Admin creates a new promotional code
 */
exports.create_promo_code = async (req, res) => {
  try {
    const {
      promo_code,
      code_value,
      code_type,  // 0 = flat amount, 1 = percentage
      code_uses,  // max usage count
      start_date,
      code_expiry,
      country_id,
      city_ids  // array of city IDs
    } = req.body;

    if (!promo_code || !code_value || code_type === undefined) {
      return res.json({
        success: false,
        message: 'Promo code, value and type are required'
      });
    }

    // CHECK: Promo code already exists
    const existing = await findPromoCodeByCode(promo_code);
    if (existing) {
      return res.json({
        success: false,
        message: 'Promo code already exists'
      });
    }

    // CREATE PROMO CODE
    const uniqueId = await generateUniqueIdForTable(promoCodes);
    const newPromo = await db.insert(promoCodes).values({
      promocode: promo_code.toUpperCase(),
      codeValue: code_value.toString(),
      codeType: code_type,
      codeUses: code_uses || 0,  // 0 = unlimited
      userUsedPromo: 0,  // initial count
      state: 1,  // 1 = active
      countryId: country_id || null,
      cityId: city_ids || [],
      startDate: start_date ? new Date(start_date) : new Date(),
      codeExpiry: code_expiry ? new Date(code_expiry) : null
    }).returning();

    res.json({
      success: true,
      message: 'Promo code created successfully',
      promo_code: {
        id: newPromo[0].id,
        code: newPromo[0].promocode,
        value: newPromo[0].codeValue,
        type: newPromo[0].codeType === 1 ? 'percentage' : 'flat',
        expiry: newPromo[0].codeExpiry
      }
    });

  } catch (error) {
    console.error('Create promo code error:', error);
    res.json({
      success: false,
      message: 'Server error while creating promo code'
    });
  }
};

/**
 * LIST PROMO CODES
 * 
 * Returns all promo codes with usage statistics
 */
exports.list_promo_codes = async (req, res) => {
  try {
    const { include_inactive = false } = req.body;

    let query = db.select().from(promoCodes);

    // Filter active/inactive
    if (!include_inactive) {
      query = query.where(eq(promoCodes.state, 1));
    }

    const promoList = await query.orderBy(desc(promoCodes.createdAt));

    // Format response
    const formattedPromos = promoList.map(promo => ({
      id: promo.id,
      code: promo.promocode,
      value: promo.codeValue,
      type: promo.codeType === 1 ? 'percentage' : 'flat',
      max_uses: promo.codeUses,
      used_count: promo.userUsedPromo,
      is_active: promo.state === 1,
      start_date: promo.startDate,
      expiry_date: promo.codeExpiry,
      created_at: promo.createdAt
    }));

    res.json({
      success: true,
      promo_codes: formattedPromos
    });

  } catch (error) {
    console.error('List promo codes error:', error);
    res.json({
      success: false,
      message: 'Server error while fetching promo codes'
    });
  }
};

/**
 * UPDATE PROMO CODE
 * 
 * Admin updates promo code details
 */
exports.update_promo_code = async (req, res) => {
  try {
    const {
      promo_id,
      code_value,
      code_type,
      code_uses,
      code_expiry,
      is_active
    } = req.body;

    if (!promo_id) {
      return res.json({
        success: false,
        message: 'Promo code ID required'
      });
    }

    // Check promo exists
    const promo = await db
      .select()
      .from(promoCodes)
      .where(eq(promoCodes.id, promo_id))
      .limit(1);

    if (promo.length === 0) {
      return res.json({
        success: false,
        message: 'Promo code not found'
      });
    }

    // Build update object
    const updateData = {};
    if (code_value !== undefined) updateData.codeValue = code_value.toString();
    if (code_type !== undefined) updateData.codeType = code_type;
    if (code_uses !== undefined) updateData.codeUses = code_uses;
    if (code_expiry) updateData.codeExpiry = new Date(code_expiry);
    if (typeof is_active === 'boolean') updateData.state = is_active ? 1 : 0;
    updateData.updatedAt = new Date();

    const updated = await db
      .update(promoCodes)
      .set(updateData)
      .where(eq(promoCodes.id, promo_id))
      .returning();

    res.json({
      success: true,
      message: 'Promo code updated successfully',
      promo_code: {
        id: updated[0].id,
        code: updated[0].promocode,
        value: updated[0].codeValue,
        is_active: updated[0].state === 1
      }
    });

  } catch (error) {
    console.error('Update promo code error:', error);
    res.json({
      success: false,
      message: 'Server error while updating promo code'
    });
  }
};

/**
 * DELETE PROMO CODE
 * 
 * Deactivates a promo code (soft delete)
 */
exports.delete_promo_code = async (req, res) => {
  try {
    const { promo_id } = req.body;

    if (!promo_id) {
      return res.json({
        success: false,
        message: 'Promo code ID required'
      });
    }

    // Deactivate instead of delete
    const updated = await db
      .update(promoCodes)
      .set({ 
        state: 0,
        updatedAt: new Date()
      })
      .where(eq(promoCodes.id, promo_id))
      .returning();

    if (updated.length === 0) {
      return res.json({
        success: false,
        message: 'Promo code not found'
      });
    }

    res.json({
      success: true,
      message: 'Promo code deactivated successfully'
    });

  } catch (error) {
    console.error('Delete promo code error:', error);
    res.json({
      success: false,
      message: 'Server error while deleting promo code'
    });
  }
};

/**
 * GET PROMO USAGE STATS
 * 
 * Returns detailed usage statistics for a promo code
 */
exports.get_promo_usage_stats = async (req, res) => {
  try {
    const { promo_id } = req.body;

    if (!promo_id) {
      return res.json({
        success: false,
        message: 'Promo code ID required'
      });
    }

    // Get promo details
    const promo = await db
      .select()
      .from(promoCodes)
      .where(eq(promoCodes.id, promo_id))
      .limit(1);

    if (promo.length === 0) {
      return res.json({
        success: false,
        message: 'Promo code not found'
      });
    }

    // Get usage history
    const usageHistory = await db
      .select({
        usage: userPromoUsed,
        trip: trips
      })
      .from(userPromoUsed)
      .leftJoin(trips, eq(userPromoUsed.tripId, trips.id))
      .where(eq(userPromoUsed.promoId, promo_id))
      .orderBy(desc(userPromoUsed.createdAt));

    // Calculate total discount given
    const totalDiscount = usageHistory.reduce((sum, item) => {
      return sum + parseFloat(item.usage.userUsedAmount || 0);
    }, 0);

    res.json({
      success: true,
      promo_code: {
        code: promo[0].promocode,
        value: promo[0].codeValue,
        type: promo[0].codeType === 1 ? 'percentage' : 'flat',
        max_uses: promo[0].codeUses,
        used_count: promo[0].userUsedPromo,
        remaining_uses: promo[0].codeUses > 0 ? 
          Math.max(0, promo[0].codeUses - promo[0].userUsedPromo) : 
          'unlimited'
      },
      stats: {
        total_uses: usageHistory.length,
        total_discount_given: totalDiscount.toFixed(2),
        usage_history: usageHistory.map(item => ({
          used_at: item.usage.createdAt,
          discount_amount: item.usage.userUsedAmount,
          trip_id: item.trip?.id,
          trip_fare: item.trip?.totalFare
        }))
      }
    });

  } catch (error) {
    console.error('Get promo usage stats error:', error);
    res.json({
      success: false,
      message: 'Server error while fetching stats'
    });
  }
};
