/**
 * REFERRALS CONTROLLER - PostgreSQL/Drizzle Migration Examples
 * 
 * This file demonstrates migration of 7 referral system functions:
 * 1. generate_referral_code - Generate unique referral code for user
 * 2. apply_referral_code - Apply referral code during registration
 * 3. get_referral_stats - Get user's referral statistics
 * 4. list_referrals - List all users referred by a user
 * 5. get_referral_earnings - Calculate referral earnings/rewards
 * 6. get_referral_leaderboard - Top referrers leaderboard
 * 7. validate_referral_code - Check if referral code is valid
 * 
 * Pattern: Viral growth and user acquisition
 */

const { db } = require('../db');
const { 
  users, providers, trips, walletHistories
} = require('../db/schema');
const { eq, and, desc, sql, isNull, isNotNull } = require('drizzle-orm');

/**
 * Helper Functions
 */

function generateReferralCode(name, userId) {
  const namePart = name.replace(/[^a-zA-Z]/g, '').substring(0, 3).toUpperCase();
  const randomPart = Math.random().toString(36).substring(2, 8).toUpperCase();
  const userPart = userId.toString().padStart(3, '0').substring(0, 3);
  return `${namePart}${userPart}${randomPart}`;
}

/**
 * GENERATE REFERRAL CODE
 * 
 * Generate a unique referral code for a user/provider
 */
exports.generate_referral_code = async (req, res) => {
  try {
    const { user_id, user_type = 'user' } = req.body;

    if (!user_id) {
      return res.json({
        success: false,
        message: 'User ID required'
      });
    }

    const table = user_type === 'provider' ? providers : users;

    // Get user info
    const user = await db
      .select()
      .from(table)
      .where(eq(table.id, user_id))
      .limit(1);

    if (user.length === 0) {
      return res.json({
        success: false,
        message: `${user_type} not found`
      });
    }

    // Check if user already has a referral code
    if (user[0].referralCode) {
      return res.json({
        success: true,
        message: 'Referral code already exists',
        referral_code: user[0].referralCode
      });
    }

    // Generate unique code
    let referralCode;
    let isUnique = false;
    let attempts = 0;
    const maxAttempts = 10;

    while (!isUnique && attempts < maxAttempts) {
      referralCode = generateReferralCode(
        user[0].firstName || user[0].name,
        user_id
      );

      // Check if code is unique
      const existingUser = await db
        .select()
        .from(users)
        .where(eq(users.referralCode, referralCode))
        .limit(1);

      const existingProvider = await db
        .select()
        .from(providers)
        .where(eq(providers.referralCode, referralCode))
        .limit(1);

      if (existingUser.length === 0 && existingProvider.length === 0) {
        isUnique = true;
      }
      attempts++;
    }

    if (!isUnique) {
      return res.json({
        success: false,
        message: 'Could not generate unique referral code. Please try again.'
      });
    }

    // Update user with referral code
    const updated = await db
      .update(table)
      .set({
        referralCode: referralCode,
        updatedAt: new Date()
      })
      .where(eq(table.id, user_id))
      .returning();

    res.json({
      success: true,
      message: 'Referral code generated successfully',
      referral_code: updated[0].referralCode
    });

  } catch (error) {
    console.error('Generate referral code error:', error);
    res.json({
      success: false,
      message: 'Server error while generating referral code'
    });
  }
};

/**
 * APPLY REFERRAL CODE
 * 
 * Apply referral code during registration
 */
exports.apply_referral_code = async (req, res) => {
  try {
    const { user_id, referral_code } = req.body;

    if (!user_id || !referral_code) {
      return res.json({
        success: false,
        message: 'User ID and referral code required'
      });
    }

    // Find referrer by code
    const referrerUser = await db
      .select()
      .from(users)
      .where(eq(users.referralCode, referral_code))
      .limit(1);

    const referrerProvider = await db
      .select()
      .from(providers)
      .where(eq(providers.referralCode, referral_code))
      .limit(1);

    if (referrerUser.length === 0 && referrerProvider.length === 0) {
      return res.json({
        success: false,
        message: 'Invalid referral code'
      });
    }

    const referrerId = referrerUser.length > 0 ? referrerUser[0].id : referrerProvider[0].id;
    const referrerType = referrerUser.length > 0 ? 'user' : 'provider';
    const referrerTable = referrerUser.length > 0 ? users : providers;
    const referrer = referrerUser.length > 0 ? referrerUser[0] : referrerProvider[0];

    // Update new user with referrer info
    await db
      .update(users)
      .set({
        isReferral: 1,
        referralBy: referrerId,
        updatedAt: new Date()
      })
      .where(eq(users.id, user_id));

    // Increment referrer's total referrals
    await db
      .update(referrerTable)
      .set({
        totalReferrals: sql`${referrerTable.totalReferrals} + 1`,
        updatedAt: new Date()
      })
      .where(eq(referrerTable.id, referrerId));

    // TODO: Apply referral bonus/rewards
    // This would typically add wallet credit to both referrer and referee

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
    res.json({
      success: false,
      message: 'Server error while applying referral code'
    });
  }
};

/**
 * GET REFERRAL STATS
 * 
 * Get user's referral statistics
 */
exports.get_referral_stats = async (req, res) => {
  try {
    const { user_id, user_type = 'user' } = req.body;

    if (!user_id) {
      return res.json({
        success: false,
        message: 'User ID required'
      });
    }

    const table = user_type === 'provider' ? providers : users;

    // Get user's referral code and stats
    const user = await db
      .select({
        referralCode: table.referralCode,
        totalReferrals: table.totalReferrals
      })
      .from(table)
      .where(eq(table.id, user_id))
      .limit(1);

    if (user.length === 0) {
      return res.json({
        success: false,
        message: `${user_type} not found`
      });
    }

    // Get detailed referral stats
    const referralStats = await db
      .select({
        totalReferred: sql<number>`count(*)`,
        activeReferrals: sql<number>`count(CASE WHEN ${users.isActive} = 1 THEN 1 END)`,
        referralsWithTrips: sql<number>`count(DISTINCT CASE WHEN EXISTS (
          SELECT 1 FROM ${trips.getSQL()} t WHERE t.user_id = ${users.id}
        ) THEN ${users.id} END)`
      })
      .from(users)
      .where(eq(users.referralBy, user_id));

    // Calculate potential earnings (this would depend on your reward structure)
    // Example: $5 per active referral
    const rewardPerReferral = 5.00;
    const totalEarnings = (referralStats[0]?.activeReferrals || 0) * rewardPerReferral;

    res.json({
      success: true,
      referral_code: user[0].referralCode || 'Not generated',
      stats: {
        total_referrals: referralStats[0]?.totalReferred || 0,
        active_referrals: referralStats[0]?.activeReferrals || 0,
        referrals_with_trips: referralStats[0]?.referralsWithTrips || 0,
        conversion_rate: referralStats[0]?.totalReferred > 0 ?
          ((referralStats[0].referralsWithTrips / referralStats[0].totalReferred) * 100).toFixed(2) : '0.00',
        estimated_earnings: totalEarnings.toFixed(2)
      }
    });

  } catch (error) {
    console.error('Get referral stats error:', error);
    res.json({
      success: false,
      message: 'Server error while fetching referral stats'
    });
  }
};

/**
 * LIST REFERRALS
 * 
 * List all users referred by a user
 */
exports.list_referrals = async (req, res) => {
  try {
    const { user_id, page = 1, limit = 50 } = req.body;

    if (!user_id) {
      return res.json({
        success: false,
        message: 'User ID required'
      });
    }

    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const offset = (pageNum - 1) * limitNum;

    // Get referred users
    const referrals = await db
      .select({
        user: users,
        tripCount: sql<number>`count(${trips.id})`,
        totalSpent: sql<string>`sum(CASE WHEN ${trips.isTripCompleted} = 1 THEN ${trips.totalFare} ELSE 0 END)`,
        lastTrip: sql<Date>`max(${trips.createdAt})`
      })
      .from(users)
      .leftJoin(trips, eq(trips.userId, users.id))
      .where(eq(users.referralBy, user_id))
      .groupBy(users.id)
      .orderBy(desc(users.createdAt))
      .limit(limitNum)
      .offset(offset);

    // Get total count
    const totalCount = await db
      .select({ count: sql<number>`count(*)` })
      .from(users)
      .where(eq(users.referralBy, user_id));

    res.json({
      success: true,
      page: pageNum,
      limit: limitNum,
      total: totalCount[0]?.count || 0,
      referrals: referrals.map(r => ({
        user_id: r.user.id,
        name: `${r.user.firstName} ${r.user.lastName}`,
        email: r.user.email,
        phone: r.user.phone,
        is_active: r.user.isActive === 1,
        joined_date: r.user.createdAt,
        total_trips: r.tripCount,
        total_spent: parseFloat(r.totalSpent || '0').toFixed(2),
        last_trip: r.lastTrip,
        status: r.tripCount > 0 ? 'Active' : 'Inactive'
      }))
    });

  } catch (error) {
    console.error('List referrals error:', error);
    res.json({
      success: false,
      message: 'Server error while listing referrals'
    });
  }
};

/**
 * GET REFERRAL EARNINGS
 * 
 * Calculate referral earnings/rewards
 */
exports.get_referral_earnings = async (req, res) => {
  try {
    const { user_id, user_type = 'user' } = req.body;

    if (!user_id) {
      return res.json({
        success: false,
        message: 'User ID required'
      });
    }

    // Get referrals who have completed trips
    const activeReferrals = await db
      .select({
        userId: users.id,
        totalTrips: sql<number>`count(${trips.id})`,
        firstTripDate: sql<Date>`min(${trips.createdAt})`,
        totalSpent: sql<string>`sum(${trips.totalFare})`
      })
      .from(users)
      .innerJoin(trips, eq(trips.userId, users.id))
      .where(and(
        eq(users.referralBy, user_id),
        eq(trips.isTripCompleted, 1)
      ))
      .groupBy(users.id);

    // Reward structure (customize based on business rules)
    const rewards = {
      signupBonus: 5.00,      // Bonus when referee signs up
      firstTripBonus: 10.00,   // Bonus when referee completes first trip
      perTripBonus: 0.50,      // Bonus per trip (up to 10 trips)
      maxTripsForBonus: 10
    };

    let totalEarnings = 0;
    const earningsBreakdown = [];

    for (const referral of activeReferrals) {
      let referralEarnings = rewards.signupBonus + rewards.firstTripBonus;
      
      // Add per-trip bonuses
      const bonusTrips = Math.min(referral.totalTrips, rewards.maxTripsForBonus);
      referralEarnings += bonusTrips * rewards.perTripBonus;

      totalEarnings += referralEarnings;

      earningsBreakdown.push({
        user_id: referral.userId,
        trips: referral.totalTrips,
        earnings: referralEarnings.toFixed(2),
        total_spent: parseFloat(referral.totalSpent || '0').toFixed(2)
      });
    }

    res.json({
      success: true,
      total_earnings: totalEarnings.toFixed(2),
      active_referrals: activeReferrals.length,
      reward_structure: rewards,
      earnings_breakdown: earningsBreakdown
    });

  } catch (error) {
    console.error('Get referral earnings error:', error);
    res.json({
      success: false,
      message: 'Server error while calculating referral earnings'
    });
  }
};

/**
 * GET REFERRAL LEADERBOARD
 * 
 * Top referrers leaderboard
 */
exports.get_referral_leaderboard = async (req, res) => {
  try {
    const { limit = 50, user_type = 'user' } = req.body;

    const table = user_type === 'provider' ? providers : users;

    // Get top referrers
    const leaderboard = await db
      .select({
        user: {
          id: table.id,
          firstName: table.firstName,
          lastName: table.lastName,
          email: table.email,
          referralCode: table.referralCode
        },
        totalReferrals: table.totalReferrals,
        activeReferrals: sql<number>`count(CASE WHEN ${users.isActive} = 1 THEN 1 END)`,
        referralsWithTrips: sql<number>`count(CASE WHEN EXISTS (
          SELECT 1 FROM ${trips.getSQL()} t WHERE t.user_id = ${users.id} AND t.is_trip_completed = 1
        ) THEN 1 END)`
      })
      .from(table)
      .leftJoin(users, eq(users.referralBy, table.id))
      .where(isNotNull(table.referralCode))
      .groupBy(table.id, table.firstName, table.lastName, table.email, table.referralCode, table.totalReferrals)
      .having(sql`${table.totalReferrals} > 0`)
      .orderBy(desc(table.totalReferrals))
      .limit(parseInt(limit));

    res.json({
      success: true,
      leaderboard: leaderboard.map((item, index) => ({
        rank: index + 1,
        user_id: item.user.id,
        name: `${item.user.firstName} ${item.user.lastName || ''}`.trim(),
        email: item.user.email,
        referral_code: item.user.referralCode,
        total_referrals: item.totalReferrals,
        active_referrals: item.activeReferrals,
        conversion_rate: item.totalReferrals > 0 ?
          ((item.referralsWithTrips / item.totalReferrals) * 100).toFixed(2) : '0.00'
      }))
    });

  } catch (error) {
    console.error('Get referral leaderboard error:', error);
    res.json({
      success: false,
      message: 'Server error while fetching leaderboard'
    });
  }
};

/**
 * VALIDATE REFERRAL CODE
 * 
 * Check if referral code is valid and get referrer info
 */
exports.validate_referral_code = async (req, res) => {
  try {
    const { referral_code } = req.body;

    if (!referral_code) {
      return res.json({
        success: false,
        message: 'Referral code required'
      });
    }

    // Check in users
    const userReferrer = await db
      .select({
        id: users.id,
        firstName: users.firstName,
        lastName: users.lastName,
        email: users.email,
        referralCode: users.referralCode,
        totalReferrals: users.totalReferrals,
        isActive: users.isActive
      })
      .from(users)
      .where(eq(users.referralCode, referral_code))
      .limit(1);

    // Check in providers
    const providerReferrer = await db
      .select({
        id: providers.id,
        firstName: providers.firstName,
        lastName: providers.lastName,
        email: providers.email,
        referralCode: providers.referralCode,
        totalReferrals: providers.totalReferrals,
        isActive: providers.isActive
      })
      .from(providers)
      .where(eq(providers.referralCode, referral_code))
      .limit(1);

    if (userReferrer.length === 0 && providerReferrer.length === 0) {
      return res.json({
        success: false,
        message: 'Invalid referral code'
      });
    }

    const referrer = userReferrer.length > 0 ? userReferrer[0] : providerReferrer[0];
    const referrerType = userReferrer.length > 0 ? 'user' : 'provider';

    if (referrer.isActive !== 1) {
      return res.json({
        success: false,
        message: 'Referral code is inactive'
      });
    }

    res.json({
      success: true,
      message: 'Valid referral code',
      referrer: {
        id: referrer.id,
        type: referrerType,
        name: `${referrer.firstName} ${referrer.lastName || ''}`.trim(),
        email: referrer.email,
        total_referrals: referrer.totalReferrals
      }
    });

  } catch (error) {
    console.error('Validate referral code error:', error);
    res.json({
      success: false,
      message: 'Server error while validating referral code'
    });
  }
};
