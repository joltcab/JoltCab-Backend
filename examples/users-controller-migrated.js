/**
 * USERS CONTROLLER - PostgreSQL/Drizzle Migration Examples
 * 
 * This file demonstrates migration of 6 essential user functions:
 * 1. get_user_profile - Get user profile info
 * 2. update_user_profile - Update user profile
 * 3. get_wallet_balance - Get wallet balance and history
 * 4. add_money_to_wallet - Recharge wallet
 * 5. get_trip_history - Get user's trip history
 * 6. apply_promo_code - Validate and apply promo code
 * 
 * Pattern: Async/await, helper functions, comprehensive validation
 */

const { db } = require('../db');
const { 
  users, trips, providers, serviceTypes, walletHistory, 
  promoCodes, userPromoUsed, paymentTransactions
} = require('../db/schema');
const { 
  findUserById,
  updateUser,
  getUserWalletHistory,
  updateUserWallet,
  createWalletHistory,
  getUserTripHistory,
  getCompletedTripsCount,
  findPromoCodeByCode,
  checkUserPromoUsed,
  createUserPromoUsed,
  hashPassword
} = require('../db/auth-helpers');
const { eq, and, desc, sql } = require('drizzle-orm');

/**
 * GET USER PROFILE
 * 
 * Returns complete user profile information
 */
exports.get_user_profile = async (req, res) => {
  try {
    const { user_id } = req.body;

    if (!user_id) {
      return res.json({
        success: false,
        message: 'User ID required'
      });
    }

    const user = await findUserById(user_id);

    if (!user) {
      return res.json({
        success: false,
        message: 'User not found'
      });
    }

    // Get completed trips count
    const completedTrips = await getCompletedTripsCount(user_id);

    res.json({
      success: true,
      user: {
        id: user.id,
        unique_id: user.uniqueId,
        first_name: user.firstName,
        last_name: user.lastName,
        email: user.email,
        phone: user.phone,
        country_phone_code: user.countryPhoneCode,
        profile_picture: user.profilePicture,
        gender: user.gender,
        wallet_balance: user.walletBalance,
        rating: user.rating,
        total_trips: completedTrips,
        referral_code: user.referralCode,
        is_email_verified: user.isEmailVerified,
        is_phone_verified: user.isPhoneVerified,
        created_at: user.createdAt
      }
    });

  } catch (error) {
    console.error('Get user profile error:', error);
    res.json({
      success: false,
      message: 'Server error while fetching profile'
    });
  }
};

/**
 * UPDATE USER PROFILE
 * 
 * Update user information (name, email, phone, profile picture)
 * 
 * BEFORE (MongoDB): Scattered validations, unclear error flow
 * AFTER (PostgreSQL): Clean validation, atomic updates
 */
exports.update_user_profile = async (req, res) => {
  try {
    const {
      user_id,
      first_name,
      last_name,
      email,
      phone,
      country_phone_code,
      profile_picture,
      gender
    } = req.body;

    if (!user_id) {
      return res.json({
        success: false,
        message: 'User ID required'
      });
    }

    const user = await findUserById(user_id);
    if (!user) {
      return res.json({
        success: false,
        message: 'User not found'
      });
    }

    // CHECK: If email is being changed, verify it's not taken
    if (email && email !== user.email) {
      const existingEmail = await db
        .select()
        .from(users)
        .where(
          and(
            eq(users.email, email.toLowerCase().trim()),
            sql`${users.id} != ${user_id}`
          )
        )
        .limit(1);

      if (existingEmail.length > 0) {
        return res.json({
          success: false,
          message: 'Email already in use'
        });
      }
    }

    // CHECK: If phone is being changed, verify it's not taken
    if (phone && country_phone_code && 
        (phone !== user.phone || country_phone_code !== user.countryPhoneCode)) {
      const existingPhone = await db
        .select()
        .from(users)
        .where(
          and(
            eq(users.phone, phone),
            eq(users.countryPhoneCode, country_phone_code),
            sql`${users.id} != ${user_id}`
          )
        )
        .limit(1);

      if (existingPhone.length > 0) {
        return res.json({
          success: false,
          message: 'Phone number already in use'
        });
      }
    }

    // Build update object with only provided fields
    const updateData = {};
    if (first_name) updateData.firstName = first_name.trim();
    if (last_name) updateData.lastName = last_name.trim();
    if (email) updateData.email = email.toLowerCase().trim();
    if (phone) updateData.phone = phone;
    if (country_phone_code) updateData.countryPhoneCode = country_phone_code;
    if (profile_picture) updateData.profilePicture = profile_picture;
    if (gender) updateData.gender = gender;

    // UPDATE USER
    const updatedUser = await updateUser(user_id, updateData);

    res.json({
      success: true,
      message: 'Profile updated successfully',
      user: {
        id: updatedUser.id,
        first_name: updatedUser.firstName,
        last_name: updatedUser.lastName,
        email: updatedUser.email,
        phone: updatedUser.phone,
        profile_picture: updatedUser.profilePicture,
        gender: updatedUser.gender
      }
    });

  } catch (error) {
    console.error('Update user profile error:', error);
    res.json({
      success: false,
      message: 'Server error while updating profile'
    });
  }
};

/**
 * GET WALLET BALANCE
 * 
 * Returns wallet balance and recent transaction history
 */
exports.get_wallet_balance = async (req, res) => {
  try {
    const { user_id, limit = 20 } = req.body;

    if (!user_id) {
      return res.json({
        success: false,
        message: 'User ID required'
      });
    }

    const user = await findUserById(user_id);
    if (!user) {
      return res.json({
        success: false,
        message: 'User not found'
      });
    }

    // Get wallet transaction history
    const history = await getUserWalletHistory(user_id, parseInt(limit));

    res.json({
      success: true,
      wallet_balance: user.walletBalance,
      currency: user.currency || 'USD',
      history: history.map(h => ({
        id: h.id,
        unique_id: h.uniqueId,
        amount: h.amount,
        transaction_type: h.transactionType,
        description: h.description,
        payment_method: h.paymentMethod,
        created_at: h.createdAt
      }))
    });

  } catch (error) {
    console.error('Get wallet balance error:', error);
    res.json({
      success: false,
      message: 'Server error while fetching wallet'
    });
  }
};

/**
 * ADD MONEY TO WALLET
 * 
 * Recharge wallet using payment gateway
 * 
 * BEFORE (MongoDB): Complex nested callbacks with payment gateway
 * AFTER (PostgreSQL): Clean async flow with proper transaction tracking
 */
exports.add_money_to_wallet = async (req, res) => {
  try {
    const {
      user_id,
      amount,
      payment_method = 'stripe',
      payment_gateway_id,
      stripe_token
    } = req.body;

    // VALIDATION
    if (!user_id || !amount) {
      return res.json({
        success: false,
        message: 'User ID and amount required'
      });
    }

    const rechargeAmount = parseFloat(amount);
    if (isNaN(rechargeAmount) || rechargeAmount <= 0) {
      return res.json({
        success: false,
        message: 'Invalid amount'
      });
    }

    const user = await findUserById(user_id);
    if (!user) {
      return res.json({
        success: false,
        message: 'User not found'
      });
    }

    // PROCESS PAYMENT
    // For now, simplified - in production, integrate with actual payment gateway
    let paymentSuccess = false;
    let paymentError = null;
    let transactionId = null;

    if (payment_method === 'stripe' && stripe_token) {
      // In production: Use Stripe API to charge customer
      // const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
      // const charge = await stripe.charges.create({
      //   amount: rechargeAmount * 100,
      //   currency: 'usd',
      //   source: stripe_token,
      //   description: 'Wallet recharge'
      // });
      // paymentSuccess = true;
      // transactionId = charge.id;
      
      // For demo:
      paymentSuccess = true;
      transactionId = 'ch_' + Date.now();
    }

    if (!paymentSuccess) {
      return res.json({
        success: false,
        message: paymentError || 'Payment failed'
      });
    }

    // UPDATE WALLET BALANCE
    const updatedUser = await updateUserWallet(user_id, rechargeAmount);

    // CREATE WALLET HISTORY RECORD
    await createWalletHistory({
      userId: user_id,
      amount: rechargeAmount,
      transactionType: 'credit',
      description: `Wallet recharge via ${payment_method}`,
      paymentMethod: payment_method,
      transactionId: transactionId,
      balanceAfter: updatedUser.walletBalance
    });

    res.json({
      success: true,
      message: 'Wallet recharged successfully',
      amount: rechargeAmount,
      new_balance: updatedUser.walletBalance,
      transaction_id: transactionId
    });

  } catch (error) {
    console.error('Add money to wallet error:', error);
    res.json({
      success: false,
      message: 'Server error while adding money to wallet'
    });
  }
};

/**
 * GET TRIP HISTORY
 * 
 * Returns paginated trip history with provider and service details
 */
exports.get_trip_history = async (req, res) => {
  try {
    const { user_id, page = 1, limit = 20 } = req.body;

    if (!user_id) {
      return res.json({
        success: false,
        message: 'User ID required'
      });
    }

    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const offset = (pageNum - 1) * limitNum;

    const tripHistory = await getUserTripHistory(user_id, limitNum, offset);

    // Format response
    const formattedTrips = tripHistory.map(item => ({
      trip: {
        id: item.trip.id,
        unique_id: item.trip.uniqueId,
        trip_status: item.trip.tripStatus,
        source_address: item.trip.sourceAddress,
        destination_address: item.trip.destinationAddress,
        total_fare: item.trip.totalFare,
        payment_mode: item.trip.paymentMode,
        rating: item.trip.rating,
        created_at: item.trip.createdAt,
        completed_at: item.trip.completedAt
      },
      provider: item.provider ? {
        id: item.provider.id,
        name: `${item.provider.firstName} ${item.provider.lastName}`,
        phone: item.provider.phone,
        rating: item.provider.rating,
        profile_picture: item.provider.profilePicture
      } : null,
      service_type: item.serviceType ? {
        id: item.serviceType.id,
        name: item.serviceType.name,
        icon: item.serviceType.icon
      } : null
    }));

    res.json({
      success: true,
      page: pageNum,
      limit: limitNum,
      trips: formattedTrips
    });

  } catch (error) {
    console.error('Get trip history error:', error);
    res.json({
      success: false,
      message: 'Server error while fetching trip history'
    });
  }
};

/**
 * APPLY PROMO CODE
 * 
 * Validate and check if user can use a promo code
 * 
 * BEFORE (MongoDB): Multiple nested queries, unclear validation
 * AFTER (PostgreSQL): Clear validation flow, atomic checks
 */
exports.apply_promo_code = async (req, res) => {
  try {
    const { user_id, promo_code } = req.body;

    if (!user_id || !promo_code) {
      return res.json({
        success: false,
        message: 'User ID and promo code required'
      });
    }

    const user = await findUserById(user_id);
    if (!user) {
      return res.json({
        success: false,
        message: 'User not found'
      });
    }

    // FIND PROMO CODE
    const promo = await findPromoCodeByCode(promo_code);

    if (!promo) {
      return res.json({
        success: false,
        message: 'Invalid promo code'
      });
    }

    // VALIDATION: Is active?
    if (!promo.isActive) {
      return res.json({
        success: false,
        message: 'Promo code is not active'
      });
    }

    // VALIDATION: Check expiry date
    if (promo.expiryDate && new Date(promo.expiryDate) < new Date()) {
      return res.json({
        success: false,
        message: 'Promo code has expired'
      });
    }

    // VALIDATION: Check usage limit
    if (promo.usageLimit && promo.usedCount >= promo.usageLimit) {
      return res.json({
        success: false,
        message: 'Promo code usage limit reached'
      });
    }

    // CHECK: User already used this promo?
    const alreadyUsed = await checkUserPromoUsed(user_id, promo.id);
    if (alreadyUsed) {
      return res.json({
        success: false,
        message: 'You have already used this promo code'
      });
    }

    // SUCCESS: Promo code is valid
    res.json({
      success: true,
      message: 'Promo code is valid',
      promo_code: {
        id: promo.id,
        code: promo.promoCode,
        discount_type: promo.discountType,
        discount_value: promo.discountValue,
        min_trip_amount: promo.minTripAmount,
        max_discount: promo.maxDiscount,
        description: promo.description
      }
    });

  } catch (error) {
    console.error('Apply promo code error:', error);
    res.json({
      success: false,
      message: 'Server error while validating promo code'
    });
  }
};

/**
 * CHANGE PASSWORD
 * 
 * Allow user to change their password
 */
exports.change_password = async (req, res) => {
  try {
    const { user_id, current_password, new_password } = req.body;

    if (!user_id || !current_password || !new_password) {
      return res.json({
        success: false,
        message: 'User ID, current password and new password required'
      });
    }

    const user = await findUserById(user_id);
    if (!user) {
      return res.json({
        success: false,
        message: 'User not found'
      });
    }

    // Verify current password
    const { comparePassword } = require('../db/auth-helpers');
    const passwordMatch = await comparePassword(current_password, user.password);
    
    if (!passwordMatch) {
      return res.json({
        success: false,
        message: 'Current password is incorrect'
      });
    }

    // Hash new password
    const hashedPassword = await hashPassword(new_password);

    // Update password
    await updateUser(user_id, { password: hashedPassword });

    res.json({
      success: true,
      message: 'Password changed successfully'
    });

  } catch (error) {
    console.error('Change password error:', error);
    res.json({
      success: false,
      message: 'Server error while changing password'
    });
  }
};
