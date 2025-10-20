/**
 * REFERRALS CONTROLLER - PostgreSQL Implementation
 * Viral growth and user acquisition system
 */

const { db } = require('../../db');
const { users, providers, trips } = require('../../db/schema');
const { eq, and, desc, sql, isNull, isNotNull } = require('drizzle-orm');

function generateReferralCode(name, userId) {
  const namePart = name.replace(/[^a-zA-Z]/g, '').substring(0, 3).toUpperCase();
  const randomPart = Math.random().toString(36).substring(2, 8).toUpperCase();
  const userPart = userId.toString().padStart(3, '0').substring(0, 3);
  return `${namePart}${userPart}${randomPart}`;
}

/**
 * GENERATE REFERRAL CODE
 * Route: POST /api/referral/generate
 */
exports.generate_referral_code = async (req, res) => {
  try {
    const { user_id, user_type = 'user' } = req.body;

    if (!user_id) {
      return res.json({ success: false, message: 'User ID required' });
    }

    const table = user_type === 'provider' ? providers : users;
    const user = await db.select().from(table).where(eq(table.id, user_id)).limit(1);

    if (user.length === 0) {
      return res.json({ success: false, message: `${user_type} not found` });
    }

    if (user[0].referralCode) {
      return res.json({
        success: true,
        message: 'Referral code already exists',
        referral_code: user[0].referralCode
      });
    }

    let referralCode;
    let isUnique = false;
    let attempts = 0;

    while (!isUnique && attempts < 10) {
      referralCode = generateReferralCode(user[0].firstName || user[0].name, user_id);
      
      const existingUser = await db.select().from(users).where(eq(users.referralCode, referralCode)).limit(1);
      const existingProvider = await db.select().from(providers).where(eq(providers.referralCode, referralCode)).limit(1);

      if (existingUser.length === 0 && existingProvider.length === 0) {
        isUnique = true;
      }
      attempts++;
    }

    if (!isUnique) {
      return res.json({ success: false, message: 'Could not generate unique referral code' });
    }

    const updated = await db.update(table)
      .set({ referralCode: referralCode, updatedAt: new Date() })
      .where(eq(table.id, user_id))
      .returning();

    res.json({
      success: true,
      message: 'Referral code generated successfully',
      referral_code: updated[0].referralCode
    });

  } catch (error) {
    console.error('Generate referral code error:', error);
    res.json({ success: false, message: 'Server error' });
  }
};

/**
 * APPLY REFERRAL CODE
 * Route: POST /api/referral/apply
 */
exports.apply_referral_code = async (req, res) => {
  try {
    const { user_id, referral_code } = req.body;

    if (!user_id || !referral_code) {
      return res.json({ success: false, message: 'User ID and referral code required' });
    }

    const referrerUser = await db.select().from(users).where(eq(users.referralCode, referral_code)).limit(1);
    const referrerProvider = await db.select().from(providers).where(eq(providers.referralCode, referral_code)).limit(1);

    if (referrerUser.length === 0 && referrerProvider.length === 0) {
      return res.json({ success: false, message: 'Invalid referral code' });
    }

    const referrerId = referrerUser.length > 0 ? referrerUser[0].id : referrerProvider[0].id;
    const referrerType = referrerUser.length > 0 ? 'user' : 'provider';
    const referrerTable = referrerUser.length > 0 ? users : providers;
    const referrer = referrerUser.length > 0 ? referrerUser[0] : referrerProvider[0];

    await db.update(users)
      .set({ isReferral: 1, referralBy: referrerId, updatedAt: new Date() })
      .where(eq(users.id, user_id));

    await db.update(referrerTable)
      .set({ totalReferrals: sql`${referrerTable.totalReferrals} + 1`, updatedAt: new Date() })
      .where(eq(referrerTable.id, referrerId));

    res.json({
      success: true,
      message: 'Referral code applied successfully',
      referrer: {
        id: referrerId,
        type: referrerType,
        name: `${referrer.firstName} ${referrer.lastName || ''}`.trim()
      }
    });

  } catch (error) {
    console.error('Apply referral code error:', error);
    res.json({ success: false, message: 'Server error' });
  }
};

/**
 * GET REFERRAL STATS
 * Route: POST /api/referral/stats
 */
exports.get_referral_stats = async (req, res) => {
  try {
    const { user_id, user_type = 'user' } = req.body;

    if (!user_id) {
      return res.json({ success: false, message: 'User ID required' });
    }

    const table = user_type === 'provider' ? providers : users;
    const user = await db.select({ referralCode: table.referralCode, totalReferrals: table.totalReferrals })
      .from(table).where(eq(table.id, user_id)).limit(1);

    if (user.length === 0) {
      return res.json({ success: false, message: `${user_type} not found` });
    }

    const referralStats = await db.select({
        totalReferred: sql<number>`count(*)`,
        activeReferrals: sql<number>`count(CASE WHEN ${users.isActive} = 1 THEN 1 END)`
      })
      .from(users)
      .where(eq(users.referralBy, user_id));

    const rewardPerReferral = 5.00;
    const totalEarnings = (referralStats[0]?.activeReferrals || 0) * rewardPerReferral;

    res.json({
      success: true,
      referral_code: user[0].referralCode || 'Not generated',
      stats: {
        total_referrals: referralStats[0]?.totalReferred || 0,
        active_referrals: referralStats[0]?.activeReferrals || 0,
        estimated_earnings: totalEarnings.toFixed(2)
      }
    });

  } catch (error) {
    console.error('Get referral stats error:', error);
    res.json({ success: false, message: 'Server error' });
  }
};

/**
 * VALIDATE REFERRAL CODE
 * Route: POST /api/referral/validate
 */
exports.validate_referral_code = async (req, res) => {
  try {
    const { referral_code } = req.body;

    if (!referral_code) {
      return res.json({ success: false, message: 'Referral code required' });
    }

    const userReferrer = await db.select().from(users).where(eq(users.referralCode, referral_code)).limit(1);
    const providerReferrer = await db.select().from(providers).where(eq(providers.referralCode, referral_code)).limit(1);

    if (userReferrer.length === 0 && providerReferrer.length === 0) {
      return res.json({ success: false, message: 'Invalid referral code' });
    }

    const referrer = userReferrer.length > 0 ? userReferrer[0] : providerReferrer[0];
    const referrerType = userReferrer.length > 0 ? 'user' : 'provider';

    if (referrer.isActive !== 1) {
      return res.json({ success: false, message: 'Referral code is inactive' });
    }

    res.json({
      success: true,
      message: 'Valid referral code',
      referrer: {
        id: referrer.id,
        type: referrerType,
        name: `${referrer.firstName} ${referrer.lastName || ''}`.trim(),
        total_referrals: referrer.totalReferrals
      }
    });

  } catch (error) {
    console.error('Validate referral code error:', error);
    res.json({ success: false, message: 'Server error' });
  }
};

module.exports = exports;
