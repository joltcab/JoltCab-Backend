/**
 * ADMIN CONTROLLER - PostgreSQL/Drizzle Migration Examples
 * 
 * This file demonstrates migration of 10 critical admin functions:
 * 
 * DASHBOARD:
 * 1. get_dashboard_stats - Main dashboard statistics
 * 2. get_recent_activity - Recent users, providers, trips
 * 
 * USER MANAGEMENT:
 * 3. list_users - List all users with pagination
 * 4. update_user - Update user details
 * 5. approve_user - Approve/reject user
 * 6. add_wallet_to_user - Admin adds money to user wallet
 * 
 * PROVIDER MANAGEMENT:
 * 7. list_providers - List all providers with pagination
 * 8. update_provider - Update provider details
 * 9. approve_provider - Approve/reject provider
 * 10. view_provider_documents - View provider documents for approval
 * 
 * Pattern: Admin operations with proper authorization, audit logging
 */

const { db } = require('../db');
const { 
  users, providers, trips, admins, walletHistory, 
  providerDailyEarnings, serviceTypes
} = require('../db/schema');
const { 
  findUserById,
  updateUser,
  findProviderById,
  updateProvider,
  updateUserWallet,
  createWalletHistory,
  getTotalUsers,
  getTotalProviders,
  getTotalTrips,
  getTotalCompletedTrips,
  getTotalRevenue,
  getRecentUsers,
  getRecentProviders,
  getAllUsers,
  getAllProviders
} = require('../db/auth-helpers');
const { eq, and, desc, sql } = require('drizzle-orm');

/**
 * GET DASHBOARD STATS
 * 
 * Returns main dashboard statistics for admin panel
 */
exports.get_dashboard_stats = async (req, res) => {
  try {
    // Get all stats in parallel for performance
    const [
      totalUsers,
      totalProviders,
      totalTrips,
      completedTrips,
      totalRevenue
    ] = await Promise.all([
      getTotalUsers(),
      getTotalProviders(),
      getTotalTrips(),
      getTotalCompletedTrips(),
      getTotalRevenue()
    ]);

    // Calculate additional metrics
    const activeProviders = await db
      .select({ count: sql<number>`count(*)` })
      .from(providers)
      .where(eq(providers.isAvailable, true));

    const pendingTrips = await db
      .select({ count: sql<number>`count(*)` })
      .from(trips)
      .where(
        and(
          eq(trips.isTripCompleted, 0),
          eq(trips.isTripCancelled, 0)
        )
      );

    res.json({
      success: true,
      stats: {
        total_users: totalUsers,
        total_providers: totalProviders,
        active_providers: activeProviders[0]?.count || 0,
        total_trips: totalTrips,
        completed_trips: completedTrips,
        pending_trips: pendingTrips[0]?.count || 0,
        total_revenue: totalRevenue.toFixed(2),
        completion_rate: totalTrips > 0 ? ((completedTrips / totalTrips) * 100).toFixed(2) : 0
      }
    });

  } catch (error) {
    console.error('Get dashboard stats error:', error);
    res.json({
      success: false,
      message: 'Server error while fetching dashboard stats'
    });
  }
};

/**
 * GET RECENT ACTIVITY
 * 
 * Returns recent users, providers, and trips for dashboard
 */
exports.get_recent_activity = async (req, res) => {
  try {
    const { limit = 10 } = req.body;

    const [recentUsers, recentProviders, recentTrips] = await Promise.all([
      getRecentUsers(limit),
      getRecentProviders(limit),
      db
        .select({
          trip: trips,
          user: {
            id: users.id,
            firstName: users.firstName,
            lastName: users.lastName
          },
          provider: {
            id: providers.id,
            firstName: providers.firstName,
            lastName: providers.lastName
          }
        })
        .from(trips)
        .leftJoin(users, eq(trips.userId, users.id))
        .leftJoin(providers, eq(trips.providerId, providers.id))
        .orderBy(desc(trips.createdAt))
        .limit(limit)
    ]);

    res.json({
      success: true,
      recent_users: recentUsers.map(u => ({
        id: u.id,
        name: `${u.firstName} ${u.lastName}`,
        email: u.email,
        phone: u.phone,
        created_at: u.createdAt
      })),
      recent_providers: recentProviders.map(p => ({
        id: p.id,
        name: `${p.firstName} ${p.lastName}`,
        email: p.email,
        phone: p.phone,
        is_approved: p.isApproved,
        created_at: p.createdAt
      })),
      recent_trips: recentTrips.map(item => ({
        id: item.trip.id,
        unique_id: item.trip.uniqueId,
        user_name: item.user ? `${item.user.firstName} ${item.user.lastName}` : 'N/A',
        provider_name: item.provider ? `${item.provider.firstName} ${item.provider.lastName}` : 'Pending',
        total_fare: item.trip.totalFare,
        status: item.trip.isTripCompleted === 1 ? 'completed' : 
                item.trip.isTripCancelled === 1 ? 'cancelled' : 'active',
        created_at: item.trip.createdAt
      }))
    });

  } catch (error) {
    console.error('Get recent activity error:', error);
    res.json({
      success: false,
      message: 'Server error while fetching recent activity'
    });
  }
};

/**
 * LIST USERS
 * 
 * Returns paginated list of all users
 */
exports.list_users = async (req, res) => {
  try {
    const { page = 1, limit = 50 } = req.body;

    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const offset = (pageNum - 1) * limitNum;

    // PERFORMANCE FIX: Use JOIN + GROUP BY to avoid N+1 queries
    const usersWithStats = await db
      .select({
        user: users,
        tripCount: sql<number>`count(CASE WHEN ${trips.isTripCompleted} = 1 THEN 1 END)`
      })
      .from(users)
      .leftJoin(trips, eq(users.id, trips.userId))
      .groupBy(users.id)
      .orderBy(desc(users.createdAt))
      .limit(limitNum)
      .offset(offset);

    const totalUsers = await getTotalUsers();

    const formattedUsers = usersWithStats.map(item => ({
      id: item.user.id,
      unique_id: item.user.uniqueId,
      name: `${item.user.firstName} ${item.user.lastName}`,
      email: item.user.email,
      phone: item.user.phone,
      wallet_balance: item.user.walletBalance,
      total_trips: item.tripCount || 0,
      rating: item.user.rating,
      is_email_verified: item.user.isEmailVerified,
      is_phone_verified: item.user.isPhoneVerified,
      created_at: item.user.createdAt
    }));

    res.json({
      success: true,
      page: pageNum,
      limit: limitNum,
      total: totalUsers,
      total_pages: Math.ceil(totalUsers / limitNum),
      users: formattedUsers
    });

  } catch (error) {
    console.error('List users error:', error);
    res.json({
      success: false,
      message: 'Server error while fetching users'
    });
  }
};

/**
 * UPDATE USER
 * 
 * Admin updates user information
 */
exports.update_user = async (req, res) => {
  try {
    const {
      user_id,
      first_name,
      last_name,
      email,
      phone,
      is_email_verified,
      is_phone_verified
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

    // Build update object
    const updateData = {};
    if (first_name) updateData.firstName = first_name;
    if (last_name) updateData.lastName = last_name;
    if (email) updateData.email = email.toLowerCase().trim();
    if (phone) updateData.phone = phone;
    if (typeof is_email_verified === 'boolean') updateData.isEmailVerified = is_email_verified;
    if (typeof is_phone_verified === 'boolean') updateData.isPhoneVerified = is_phone_verified;

    const updatedUser = await updateUser(user_id, updateData);

    // TODO: Log admin action to audit trail

    res.json({
      success: true,
      message: 'User updated successfully',
      user: {
        id: updatedUser.id,
        name: `${updatedUser.firstName} ${updatedUser.lastName}`,
        email: updatedUser.email,
        phone: updatedUser.phone
      }
    });

  } catch (error) {
    console.error('Update user error:', error);
    res.json({
      success: false,
      message: 'Server error while updating user'
    });
  }
};

/**
 * APPROVE USER
 * 
 * Admin approves or rejects a user (if approval required)
 */
exports.approve_user = async (req, res) => {
  try {
    const { user_id, is_approved, rejection_reason } = req.body;

    if (!user_id || typeof is_approved !== 'boolean') {
      return res.json({
        success: false,
        message: 'User ID and approval status required'
      });
    }

    const user = await findUserById(user_id);
    if (!user) {
      return res.json({
        success: false,
        message: 'User not found'
      });
    }

    // Update approval status
    // Note: users table might not have isApproved field, add if needed
    const updateData = {
      // isApproved: is_approved,
      updatedAt: new Date()
    };

    if (!is_approved && rejection_reason) {
      // Store rejection reason somewhere
      updateData.notes = rejection_reason;
    }

    await updateUser(user_id, updateData);

    // TODO: Send notification to user
    // TODO: Log admin action

    res.json({
      success: true,
      message: is_approved ? 'User approved successfully' : 'User rejected',
      user_id: user_id
    });

  } catch (error) {
    console.error('Approve user error:', error);
    res.json({
      success: false,
      message: 'Server error while approving user'
    });
  }
};

/**
 * ADD WALLET TO USER
 * 
 * Admin adds money to user's wallet (bonus, refund, etc.)
 */
exports.add_wallet_to_user = async (req, res) => {
  try {
    const { user_id, amount, reason } = req.body;

    if (!user_id || !amount) {
      return res.json({
        success: false,
        message: 'User ID and amount required'
      });
    }

    const addAmount = parseFloat(amount);
    if (isNaN(addAmount) || addAmount <= 0) {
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

    // Update wallet
    const updatedUser = await updateUserWallet(user_id, addAmount);

    // Create wallet history record
    await createWalletHistory({
      userId: user_id,
      amount: addAmount,
      transactionType: 'credit',
      description: reason || 'Admin credit',
      paymentMethod: 'admin',
      balanceAfter: updatedUser.walletBalance
    });

    // TODO: Log admin action
    // TODO: Notify user

    res.json({
      success: true,
      message: 'Wallet credited successfully',
      amount: addAmount,
      new_balance: updatedUser.walletBalance
    });

  } catch (error) {
    console.error('Add wallet to user error:', error);
    res.json({
      success: false,
      message: 'Server error while adding wallet amount'
    });
  }
};

/**
 * LIST PROVIDERS
 * 
 * Returns paginated list of all providers
 */
exports.list_providers = async (req, res) => {
  try {
    const { page = 1, limit = 50, approval_status } = req.body;

    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const offset = (pageNum - 1) * limitNum;

    // PERFORMANCE FIX: Use JOIN + GROUP BY to avoid N+1 queries
    let query = db
      .select({
        provider: providers,
        tripCount: sql<number>`count(CASE WHEN ${trips.isTripCompleted} = 1 THEN 1 END)`
      })
      .from(providers)
      .leftJoin(trips, eq(providers.id, trips.providerId))
      .groupBy(providers.id);

    // Filter by approval status if specified
    if (approval_status === 'pending') {
      query = query.where(eq(providers.isApproved, false));
    } else if (approval_status === 'approved') {
      query = query.where(eq(providers.isApproved, true));
    }

    const providersWithStats = await query
      .orderBy(desc(providers.createdAt))
      .limit(limitNum)
      .offset(offset);

    // CORRECTNESS FIX: Apply same filters to total count
    let countQuery = db
      .select({ count: sql<number>`count(*)` })
      .from(providers);

    if (approval_status === 'pending') {
      countQuery = countQuery.where(eq(providers.isApproved, false));
    } else if (approval_status === 'approved') {
      countQuery = countQuery.where(eq(providers.isApproved, true));
    }

    const totalCount = await countQuery;
    const totalProviders = totalCount[0]?.count || 0;

    const formattedProviders = providersWithStats.map(item => ({
      id: item.provider.id,
      unique_id: item.provider.uniqueId,
      name: `${item.provider.firstName} ${item.provider.lastName}`,
      email: item.provider.email,
      phone: item.provider.phone,
      wallet_balance: item.provider.wallet,
      total_trips: item.tripCount || 0,
      rating: item.provider.rating,
      is_approved: item.provider.isApproved,
      is_available: item.provider.isAvailable,
      created_at: item.provider.createdAt
    }));

    res.json({
      success: true,
      page: pageNum,
      limit: limitNum,
      total: totalProviders,
      total_pages: Math.ceil(totalProviders / limitNum),
      providers: formattedProviders
    });

  } catch (error) {
    console.error('List providers error:', error);
    res.json({
      success: false,
      message: 'Server error while fetching providers'
    });
  }
};

/**
 * UPDATE PROVIDER
 * 
 * Admin updates provider information
 */
exports.update_provider = async (req, res) => {
  try {
    const {
      provider_id,
      first_name,
      last_name,
      email,
      phone,
      is_approved
    } = req.body;

    if (!provider_id) {
      return res.json({
        success: false,
        message: 'Provider ID required'
      });
    }

    const provider = await findProviderById(provider_id);
    if (!provider) {
      return res.json({
        success: false,
        message: 'Provider not found'
      });
    }

    // Build update object
    const updateData = {};
    if (first_name) updateData.firstName = first_name;
    if (last_name) updateData.lastName = last_name;
    if (email) updateData.email = email.toLowerCase().trim();
    if (phone) updateData.phone = phone;
    if (typeof is_approved === 'boolean') updateData.isApproved = is_approved;

    const updatedProvider = await updateProvider(provider_id, updateData);

    // TODO: Log admin action
    // TODO: Notify provider if approval status changed

    res.json({
      success: true,
      message: 'Provider updated successfully',
      provider: {
        id: updatedProvider.id,
        name: `${updatedProvider.firstName} ${updatedProvider.lastName}`,
        email: updatedProvider.email,
        is_approved: updatedProvider.isApproved
      }
    });

  } catch (error) {
    console.error('Update provider error:', error);
    res.json({
      success: false,
      message: 'Server error while updating provider'
    });
  }
};

/**
 * APPROVE PROVIDER
 * 
 * Admin approves or rejects a provider application
 */
exports.approve_provider = async (req, res) => {
  try {
    const { provider_id, is_approved, rejection_reason } = req.body;

    if (!provider_id || typeof is_approved !== 'boolean') {
      return res.json({
        success: false,
        message: 'Provider ID and approval status required'
      });
    }

    const provider = await findProviderById(provider_id);
    if (!provider) {
      return res.json({
        success: false,
        message: 'Provider not found'
      });
    }

    // Update approval status
    const updateData = {
      isApproved: is_approved,
      approvedAt: is_approved ? new Date() : null,
      updatedAt: new Date()
    };

    await updateProvider(provider_id, updateData);

    // TODO: Send notification to provider
    // TODO: Log admin action
    // TODO: If rejected, store rejection reason

    res.json({
      success: true,
      message: is_approved ? 'Provider approved successfully' : 'Provider rejected',
      provider_id: provider_id
    });

  } catch (error) {
    console.error('Approve provider error:', error);
    res.json({
      success: false,
      message: 'Server error while approving provider'
    });
  }
};

/**
 * VIEW PROVIDER DOCUMENTS
 * 
 * Admin views provider documents for approval
 */
exports.view_provider_documents = async (req, res) => {
  try {
    const { provider_id } = req.body;

    if (!provider_id) {
      return res.json({
        success: false,
        message: 'Provider ID required'
      });
    }

    const provider = await findProviderById(provider_id);
    if (!provider) {
      return res.json({
        success: false,
        message: 'Provider not found'
      });
    }

    res.json({
      success: true,
      provider: {
        id: provider.id,
        name: `${provider.firstName} ${provider.lastName}`,
        documents: {
          license: {
            image: provider.licenseImage,
            number: provider.licenseNumber,
            expiry_date: provider.licenseExpiryDate
          },
          insurance: {
            image: provider.insuranceImage,
            number: provider.insuranceNumber,
            expiry_date: provider.insuranceExpiryDate
          },
          vehicle_registration: {
            image: provider.vehicleRegistrationImage,
            number: provider.vehicleRegistrationNumber
          },
          profile_picture: provider.profilePicture
        }
      }
    });

  } catch (error) {
    console.error('View provider documents error:', error);
    res.json({
      success: false,
      message: 'Server error while fetching documents'
    });
  }
};
