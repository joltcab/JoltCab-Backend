/**
 * CORPORATE CONTROLLER - PostgreSQL/Drizzle Migration Examples
 * 
 * This file demonstrates migration of 8 corporate management functions:
 * 1. corporate_register - Register new corporate account
 * 2. corporate_login - Corporate login authentication
 * 3. get_corporate_profile - Get corporate profile details
 * 4. update_corporate_profile - Update corporate information
 * 5. list_corporate_employees - List all employees
 * 6. add_corporate_employee - Add employee to corporate account
 * 7. remove_corporate_employee - Remove employee
 * 8. get_corporate_trips - Get all corporate trips
 * 
 * Pattern: B2B corporate ride management
 */

const { db } = require('../db');
const { 
  corporates, users, trips, providers
} = require('../db/schema');
const { eq, and, desc, sql, inArray } = require('drizzle-orm');
const bcrypt = require('bcryptjs');
const crypto = require('crypto');

/**
 * Helper Functions
 */

function generateReferralCode(length = 6) {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let code = '';
  for (let i = 0; i < length; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
}

function generateToken(length = 32) {
  return crypto.randomBytes(length).toString('hex');
}

/**
 * CORPORATE REGISTER
 * 
 * Register a new corporate account
 */
exports.corporate_register = async (req, res) => {
  try {
    const {
      company_name,
      email,
      phone,
      password,
      country_id,
      country_phone_code,
      country_name,
      wallet_currency_code
    } = req.body;

    if (!company_name || !email || !password || !phone) {
      return res.json({
        success: false,
        message: 'Company name, email, phone and password are required'
      });
    }

    // CHECK: Email already exists
    const existingEmail = await db
      .select()
      .from(corporates)
      .where(eq(corporates.email, email.toLowerCase().trim()))
      .limit(1);

    if (existingEmail.length > 0) {
      return res.json({
        success: false,
        message: 'Email already registered'
      });
    }

    // CHECK: Phone already exists
    const existingPhone = await db
      .select()
      .from(corporates)
      .where(eq(corporates.phone, phone))
      .limit(1);

    if (existingPhone.length > 0) {
      return res.json({
        success: false,
        message: 'Phone number already registered'
      });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);
    const referralCode = generateReferralCode();
    const token = generateToken();

    // Generate unique_id
    const lastCorporate = await db
      .select({ id: corporates.id })
      .from(corporates)
      .orderBy(desc(corporates.id))
      .limit(1);

    const uniqueId = lastCorporate.length > 0 ? lastCorporate[0].id + 1 : 1;

    // CREATE CORPORATE
    const newCorporate = await db.insert(corporates).values({
      uniqueId: uniqueId,
      name: company_name.trim(),
      email: email.toLowerCase().trim(),
      phone: phone,
      password: hashedPassword,
      countryPhoneCode: country_phone_code || '',
      countryName: country_name || '',
      countryId: country_id,
      walletCurrencyCode: wallet_currency_code || 'USD',
      wallet: '0',
      isApproved: 0, // Pending approval
      token: token,
      referralCode: referralCode
    }).returning();

    // TODO: Send registration email notification

    res.json({
      success: true,
      message: 'Corporate account registered successfully. Awaiting admin approval.',
      corporate: {
        id: newCorporate[0].id,
        name: newCorporate[0].name,
        email: newCorporate[0].email,
        referral_code: newCorporate[0].referralCode,
        is_approved: newCorporate[0].isApproved === 1
      }
    });

  } catch (error) {
    console.error('Corporate register error:', error);
    res.json({
      success: false,
      message: 'Server error while registering corporate account'
    });
  }
};

/**
 * CORPORATE LOGIN
 * 
 * Authenticate corporate account
 */
exports.corporate_login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.json({
        success: false,
        message: 'Email and password are required'
      });
    }

    // Find corporate by email
    const corporate = await db
      .select()
      .from(corporates)
      .where(eq(corporates.email, email.toLowerCase().trim()))
      .limit(1);

    if (corporate.length === 0) {
      return res.json({
        success: false,
        message: 'Email not registered'
      });
    }

    const corp = corporate[0];

    // Verify password
    const passwordMatch = await bcrypt.compare(password, corp.password);

    if (!passwordMatch) {
      return res.json({
        success: false,
        message: 'Invalid password'
      });
    }

    // Check if approved
    if (corp.isApproved !== 1) {
      return res.json({
        success: false,
        message: 'Corporate account pending admin approval'
      });
    }

    // Generate new session token
    const newToken = generateToken();
    await db
      .update(corporates)
      .set({ token: newToken, updatedAt: new Date() })
      .where(eq(corporates.id, corp.id));

    res.json({
      success: true,
      message: 'Login successful',
      token: newToken,
      corporate: {
        id: corp.id,
        name: corp.name,
        email: corp.email,
        phone: corp.phone,
        wallet_balance: corp.wallet,
        wallet_currency: corp.walletCurrencyCode
      }
    });

  } catch (error) {
    console.error('Corporate login error:', error);
    res.json({
      success: false,
      message: 'Server error during login'
    });
  }
};

/**
 * GET CORPORATE PROFILE
 * 
 * Get corporate profile details
 */
exports.get_corporate_profile = async (req, res) => {
  try {
    const { corporate_id } = req.body;

    if (!corporate_id) {
      return res.json({
        success: false,
        message: 'Corporate ID required'
      });
    }

    const corporate = await db
      .select()
      .from(corporates)
      .where(eq(corporates.id, corporate_id))
      .limit(1);

    if (corporate.length === 0) {
      return res.json({
        success: false,
        message: 'Corporate not found'
      });
    }

    const corp = corporate[0];

    // Get employee count
    const employeeCount = await db
      .select({ count: sql<number>`count(*)` })
      .from(users)
      .where(eq(users.corporateId, corporate_id));

    // Get total trips
    const tripStats = await db
      .select({
        total: sql<number>`count(*)`,
        completed: sql<number>`count(CASE WHEN ${trips.isTripCompleted} = 1 THEN 1 END)`,
        totalSpent: sql<string>`sum(CASE WHEN ${trips.isTripCompleted} = 1 THEN ${trips.totalFare} ELSE 0 END)`
      })
      .from(trips)
      .leftJoin(users, eq(trips.userId, users.id))
      .where(eq(users.corporateId, corporate_id));

    res.json({
      success: true,
      corporate: {
        id: corp.id,
        name: corp.name,
        email: corp.email,
        phone: corp.phone,
        country: corp.countryName,
        wallet_balance: corp.wallet,
        wallet_currency: corp.walletCurrencyCode,
        referral_code: corp.referralCode,
        is_approved: corp.isApproved === 1,
        created_at: corp.createdAt
      },
      stats: {
        total_employees: employeeCount[0]?.count || 0,
        total_trips: tripStats[0]?.total || 0,
        completed_trips: tripStats[0]?.completed || 0,
        total_spent: parseFloat(tripStats[0]?.totalSpent || '0').toFixed(2)
      }
    });

  } catch (error) {
    console.error('Get corporate profile error:', error);
    res.json({
      success: false,
      message: 'Server error while fetching profile'
    });
  }
};

/**
 * UPDATE CORPORATE PROFILE
 * 
 * Update corporate information
 */
exports.update_corporate_profile = async (req, res) => {
  try {
    const {
      corporate_id,
      company_name,
      phone,
      country_phone_code,
      country_name
    } = req.body;

    if (!corporate_id) {
      return res.json({
        success: false,
        message: 'Corporate ID required'
      });
    }

    // Build update object
    const updateData = { updatedAt: new Date() };
    if (company_name) updateData.name = company_name.trim();
    if (phone) updateData.phone = phone;
    if (country_phone_code) updateData.countryPhoneCode = country_phone_code;
    if (country_name) updateData.countryName = country_name;

    const updated = await db
      .update(corporates)
      .set(updateData)
      .where(eq(corporates.id, corporate_id))
      .returning();

    if (updated.length === 0) {
      return res.json({
        success: false,
        message: 'Corporate not found'
      });
    }

    res.json({
      success: true,
      message: 'Profile updated successfully',
      corporate: {
        id: updated[0].id,
        name: updated[0].name,
        phone: updated[0].phone
      }
    });

  } catch (error) {
    console.error('Update corporate profile error:', error);
    res.json({
      success: false,
      message: 'Server error while updating profile'
    });
  }
};

/**
 * LIST CORPORATE EMPLOYEES
 * 
 * Get all employees linked to corporate account
 */
exports.list_corporate_employees = async (req, res) => {
  try {
    const { corporate_id, page = 1, limit = 50 } = req.body;

    if (!corporate_id) {
      return res.json({
        success: false,
        message: 'Corporate ID required'
      });
    }

    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const offset = (pageNum - 1) * limitNum;

    // Get employees with trip stats in single query
    const employees = await db
      .select({
        user: users,
        tripCount: sql<number>`count(CASE WHEN ${trips.isTripCompleted} = 1 THEN 1 END)`,
        totalSpent: sql<string>`sum(CASE WHEN ${trips.isTripCompleted} = 1 THEN ${trips.totalFare} ELSE 0 END)`
      })
      .from(users)
      .leftJoin(trips, eq(users.id, trips.userId))
      .where(eq(users.corporateId, corporate_id))
      .groupBy(users.id)
      .orderBy(desc(users.createdAt))
      .limit(limitNum)
      .offset(offset);

    // Get total count
    const totalCount = await db
      .select({ count: sql<number>`count(*)` })
      .from(users)
      .where(eq(users.corporateId, corporate_id));

    res.json({
      success: true,
      page: pageNum,
      limit: limitNum,
      total: totalCount[0]?.count || 0,
      employees: employees.map(item => ({
        id: item.user.id,
        name: `${item.user.firstName} ${item.user.lastName}`,
        email: item.user.email,
        phone: item.user.phone,
        total_trips: item.tripCount || 0,
        total_spent: parseFloat(item.totalSpent || '0').toFixed(2),
        created_at: item.user.createdAt
      }))
    });

  } catch (error) {
    console.error('List corporate employees error:', error);
    res.json({
      success: false,
      message: 'Server error while fetching employees'
    });
  }
};

/**
 * ADD CORPORATE EMPLOYEE
 * 
 * Add existing user to corporate account or create new employee
 */
exports.add_corporate_employee = async (req, res) => {
  try {
    const { corporate_id, user_email } = req.body;

    if (!corporate_id || !user_email) {
      return res.json({
        success: false,
        message: 'Corporate ID and user email are required'
      });
    }

    // Check corporate exists
    const corporate = await db
      .select()
      .from(corporates)
      .where(eq(corporates.id, corporate_id))
      .limit(1);

    if (corporate.length === 0) {
      return res.json({
        success: false,
        message: 'Corporate not found'
      });
    }

    // Find user by email
    const user = await db
      .select()
      .from(users)
      .where(eq(users.email, user_email.toLowerCase().trim()))
      .limit(1);

    if (user.length === 0) {
      return res.json({
        success: false,
        message: 'User not found. Please register first.'
      });
    }

    // Link user to corporate
    const updated = await db
      .update(users)
      .set({
        corporateId: corporate_id,
        updatedAt: new Date()
      })
      .where(eq(users.id, user[0].id))
      .returning();

    res.json({
      success: true,
      message: 'Employee added to corporate account',
      employee: {
        id: updated[0].id,
        name: `${updated[0].firstName} ${updated[0].lastName}`,
        email: updated[0].email
      }
    });

  } catch (error) {
    console.error('Add corporate employee error:', error);
    res.json({
      success: false,
      message: 'Server error while adding employee'
    });
  }
};

/**
 * REMOVE CORPORATE EMPLOYEE
 * 
 * Remove employee from corporate account
 */
exports.remove_corporate_employee = async (req, res) => {
  try {
    const { corporate_id, user_id } = req.body;

    if (!corporate_id || !user_id) {
      return res.json({
        success: false,
        message: 'Corporate ID and user ID are required'
      });
    }

    // Verify user belongs to corporate
    const user = await db
      .select()
      .from(users)
      .where(
        and(
          eq(users.id, user_id),
          eq(users.corporateId, corporate_id)
        )
      )
      .limit(1);

    if (user.length === 0) {
      return res.json({
        success: false,
        message: 'Employee not found in this corporate account'
      });
    }

    // Remove corporate link (set to null)
    await db
      .update(users)
      .set({
        corporateId: null,
        updatedAt: new Date()
      })
      .where(eq(users.id, user_id));

    res.json({
      success: true,
      message: 'Employee removed from corporate account'
    });

  } catch (error) {
    console.error('Remove corporate employee error:', error);
    res.json({
      success: false,
      message: 'Server error while removing employee'
    });
  }
};

/**
 * GET CORPORATE TRIPS
 * 
 * Get all trips made by corporate employees
 */
exports.get_corporate_trips = async (req, res) => {
  try {
    const { corporate_id, page = 1, limit = 50, status } = req.body;

    if (!corporate_id) {
      return res.json({
        success: false,
        message: 'Corporate ID required'
      });
    }

    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const offset = (pageNum - 1) * limitNum;

    // Get all corporate employee IDs
    const corporateUsers = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.corporateId, corporate_id));

    if (corporateUsers.length === 0) {
      return res.json({
        success: true,
        page: pageNum,
        limit: limitNum,
        total: 0,
        trips: []
      });
    }

    const userIds = corporateUsers.map(u => u.id);

    // Build query
    let query = db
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
      .where(inArray(trips.userId, userIds));

    // Apply status filter
    if (status === 'completed') {
      query = query.where(eq(trips.isTripCompleted, 1));
    } else if (status === 'cancelled') {
      query = query.where(eq(trips.isTripCancelled, 1));
    } else if (status === 'active') {
      query = query.where(
        and(
          eq(trips.isTripCompleted, 0),
          eq(trips.isTripCancelled, 0)
        )
      );
    }

    const tripsList = await query
      .orderBy(desc(trips.createdAt))
      .limit(limitNum)
      .offset(offset);

    // Get total count with same filters
    let countQuery = db
      .select({ count: sql<number>`count(*)` })
      .from(trips)
      .where(inArray(trips.userId, userIds));

    if (status === 'completed') {
      countQuery = countQuery.where(eq(trips.isTripCompleted, 1));
    } else if (status === 'cancelled') {
      countQuery = countQuery.where(eq(trips.isTripCancelled, 1));
    } else if (status === 'active') {
      countQuery = countQuery.where(
        and(
          eq(trips.isTripCompleted, 0),
          eq(trips.isTripCancelled, 0)
        )
      );
    }

    const totalCount = await countQuery;

    res.json({
      success: true,
      page: pageNum,
      limit: limitNum,
      total: totalCount[0]?.count || 0,
      trips: tripsList.map(item => ({
        id: item.trip.id,
        unique_id: item.trip.uniqueId,
        employee_name: item.user ? `${item.user.firstName} ${item.user.lastName}` : 'N/A',
        provider_name: item.provider ? `${item.provider.firstName} ${item.provider.lastName}` : 'Pending',
        source_address: item.trip.sourceAddress,
        destination_address: item.trip.destinationAddress,
        total_fare: item.trip.totalFare,
        status: item.trip.isTripCompleted === 1 ? 'completed' :
                item.trip.isTripCancelled === 1 ? 'cancelled' : 'active',
        created_at: item.trip.createdAt
      }))
    });

  } catch (error) {
    console.error('Get corporate trips error:', error);
    res.json({
      success: false,
      message: 'Server error while fetching trips'
    });
  }
};
