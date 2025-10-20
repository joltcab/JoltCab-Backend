/**
 * PROVIDERS CONTROLLER - PostgreSQL/Drizzle Migration Examples
 * 
 * This file demonstrates migration of 3 critical provider functions:
 * 1. provider_register - New provider registration
 * 2. provider_login - Provider authentication
 * 3. update_location - Real-time location updates
 * 
 * Pattern: Async/await, helper functions, type-safe queries, security best practices
 */

const { db } = require('../db');
const { providers, cities, countries, vehicles, providerVehicles } = require('../db/schema');
const { 
  findProviderByEmail, 
  findProviderByPhone, 
  findProviderById,
  createProvider,
  updateProvider,
  hashPassword, 
  comparePassword,
  generateToken,
  generateReferralCode,
  findCountryByName,
  findCityById
} = require('../db/auth-helpers');
const { eq, and, or } = require('drizzle-orm');

/**
 * PROVIDER REGISTRATION
 * 
 * Register a new driver/provider with validation and profile creation
 * 
 * BEFORE (MongoDB): Nested callbacks, hard to trace errors
 * AFTER (PostgreSQL): Clean validation flow, better error messages
 */
exports.provider_register = async (req, res) => {
  try {
    const {
      first_name,
      last_name,
      email,
      password,
      phone,
      country_phone_code,
      country,
      city_id,
      login_by = 'manual'
    } = req.body;

    // VALIDATION: Required fields
    if (!first_name || !last_name || !phone || !country_phone_code) {
      return res.json({
        success: false,
        error_code: 801,
        message: 'Missing required fields'
      });
    }

    // VALIDATION: Email required for manual registration
    if (login_by === 'manual' && (!email || !password)) {
      return res.json({
        success: false,
        error_code: 802,
        message: 'Email and password required for manual registration'
      });
    }

    // CHECK: Email already exists
    if (email) {
      const existingByEmail = await findProviderByEmail(email);
      if (existingByEmail) {
        return res.json({
          success: false,
          error_code: 803,
          message: 'Email already registered'
        });
      }
    }

    // CHECK: Phone already exists
    const existingByPhone = await findProviderByPhone(phone, country_phone_code);
    if (existingByPhone) {
      return res.json({
        success: false,
        error_code: 804,
        message: 'Phone number already registered'
      });
    }

    // VALIDATION: City exists
    if (city_id) {
      const city = await findCityById(city_id);
      if (!city) {
        return res.json({
          success: false,
          error_code: 805,
          message: 'Invalid city'
        });
      }
    }

    // HASH PASSWORD (if manual registration)
    let hashedPassword = null;
    if (login_by === 'manual' && password) {
      hashedPassword = await hashPassword(password);
    }

    // GENERATE TOKENS
    const accessToken = generateToken(32);
    const referralCode = generateReferralCode(8);

    // CREATE PROVIDER
    const providerData = {
      firstName: first_name,
      lastName: last_name,
      email: email ? email.toLowerCase().trim() : null,
      password: hashedPassword,
      phone: phone,
      countryPhoneCode: country_phone_code,
      country: country || null,
      cityId: city_id || null,
      loginBy: login_by,
      token: accessToken,
      referralCode: referralCode,
      isApproved: false, // Requires admin approval
      isAvailable: false, // Online/offline status
      rating: 5.0,
      totalRides: 0
    };

    const newProvider = await createProvider(providerData);

    // Return success with access token
    res.json({
      success: true,
      message: 'Registration successful. Awaiting admin approval.',
      provider_id: newProvider.id,
      unique_id: newProvider.uniqueId,
      token: accessToken,
      is_approved: false,
      provider: {
        id: newProvider.id,
        first_name: newProvider.firstName,
        last_name: newProvider.lastName,
        email: newProvider.email,
        phone: newProvider.phone,
        referral_code: newProvider.referralCode
      }
    });

  } catch (error) {
    console.error('Provider registration error:', error);
    res.json({
      success: false,
      error_code: 999,
      message: 'Server error during registration'
    });
  }
};

/**
 * PROVIDER LOGIN
 * 
 * Authenticate provider and return profile with token
 * 
 * BEFORE (MongoDB): Callback pyramid, unclear error paths
 * AFTER (PostgreSQL): Clear authentication flow, consistent responses
 */
exports.provider_login = async (req, res) => {
  try {
    const {
      email,
      password,
      phone,
      country_phone_code,
      login_by = 'manual'
    } = req.body;

    let provider = null;

    // AUTHENTICATION: Email/Password
    if (login_by === 'manual') {
      if (!email || !password) {
        return res.json({
          success: false,
          error_code: 806,
          message: 'Email and password required'
        });
      }

      provider = await findProviderByEmail(email);

      if (!provider) {
        return res.json({
          success: false,
          error_code: 807,
          message: 'Provider not found'
        });
      }

      // VERIFY PASSWORD
      const passwordMatch = await comparePassword(password, provider.password);
      if (!passwordMatch) {
        return res.json({
          success: false,
          error_code: 808,
          message: 'Incorrect password'
        });
      }
    }
    // AUTHENTICATION: Phone (for OTP login)
    else if (login_by === 'phone') {
      if (!phone || !country_phone_code) {
        return res.json({
          success: false,
          error_code: 809,
          message: 'Phone and country code required'
        });
      }

      provider = await findProviderByPhone(phone, country_phone_code);

      if (!provider) {
        return res.json({
          success: false,
          error_code: 810,
          message: 'Provider not found with this phone'
        });
      }
    }

    // CHECK: Account approval status
    if (!provider.isApproved) {
      return res.json({
        success: false,
        error_code: 811,
        message: 'Account pending admin approval',
        is_approved: false
      });
    }

    // GENERATE NEW TOKEN
    const newToken = generateToken(32);
    await updateProvider(provider.id, { token: newToken });

    // Return success with full profile
    res.json({
      success: true,
      message: 'Login successful',
      token: newToken,
      provider: {
        id: provider.id,
        unique_id: provider.uniqueId,
        first_name: provider.firstName,
        last_name: provider.lastName,
        email: provider.email,
        phone: provider.phone,
        country_phone_code: provider.countryPhoneCode,
        profile_picture: provider.profilePicture,
        rating: provider.rating,
        total_rides: provider.totalRides,
        is_available: provider.isAvailable,
        is_approved: provider.isApproved,
        wallet_balance: provider.walletBalance,
        referral_code: provider.referralCode
      }
    });

  } catch (error) {
    console.error('Provider login error:', error);
    res.json({
      success: false,
      error_code: 999,
      message: 'Server error during login'
    });
  }
};

/**
 * UPDATE LOCATION
 * 
 * Update provider's real-time location (called frequently by mobile app)
 * 
 * BEFORE (MongoDB): Simple update but slow validation
 * AFTER (PostgreSQL): Optimized for high-frequency updates
 */
exports.update_location = async (req, res) => {
  try {
    const { provider_id, location, bearing } = req.body;

    // VALIDATION: Required fields
    if (!provider_id || !location || !Array.isArray(location) || location.length !== 2) {
      return res.json({
        success: false,
        message: 'Provider ID and valid location [lat, lng] required'
      });
    }

    const [latitude, longitude] = location;

    // VALIDATION: Valid coordinates
    if (latitude < -90 || latitude > 90 || longitude < -180 || longitude > 180) {
      return res.json({
        success: false,
        message: 'Invalid coordinates'
      });
    }

    // UPDATE LOCATION
    // Note: This query is called very frequently (every 5-10 seconds)
    // So we keep it minimal and fast
    const updated = await updateProvider(provider_id, {
      currentLocation: [latitude, longitude],
      bearing: bearing || 0,
      lastLocationUpdate: new Date()
    });

    if (!updated) {
      return res.json({
        success: false,
        message: 'Provider not found'
      });
    }

    res.json({
      success: true,
      message: 'Location updated'
    });

  } catch (error) {
    console.error('Update location error:', error);
    res.json({
      success: false,
      message: 'Server error updating location'
    });
  }
};

/**
 * CHANGE PROVIDER STATUS
 * 
 * Toggle provider online/offline status
 */
exports.change_provider_status = async (req, res) => {
  try {
    const { provider_id, is_available } = req.body;

    if (!provider_id || typeof is_available !== 'boolean') {
      return res.json({
        success: false,
        message: 'Provider ID and status (true/false) required'
      });
    }

    const updated = await updateProvider(provider_id, {
      isAvailable: is_available
    });

    if (!updated) {
      return res.json({
        success: false,
        message: 'Provider not found'
      });
    }

    res.json({
      success: true,
      message: `Provider is now ${is_available ? 'online' : 'offline'}`,
      is_available: updated.isAvailable
    });

  } catch (error) {
    console.error('Change provider status error:', error);
    res.json({
      success: false,
      message: 'Server error changing status'
    });
  }
};

/**
 * GET PROVIDER INFO
 * 
 * Returns complete provider profile and stats
 */
exports.get_provider_info = async (req, res) => {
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

    // Get completed trips count
    const completedTrips = await db
      .select({ count: sql<number>`count(*)` })
      .from(trips)
      .where(
        and(
          eq(trips.providerId, provider_id),
          eq(trips.isTripCompleted, 1)
        )
      );

    res.json({
      success: true,
      provider: {
        id: provider.id,
        unique_id: provider.uniqueId,
        first_name: provider.firstName,
        last_name: provider.lastName,
        email: provider.email,
        phone: provider.phone,
        country_phone_code: provider.countryPhoneCode,
        profile_picture: provider.profilePicture,
        gender: provider.gender,
        is_available: provider.isAvailable,
        is_approved: provider.isApproved,
        wallet_balance: provider.wallet,
        rating: provider.rating,
        rate_count: provider.rateCount,
        total_trips: completedTrips[0]?.count || 0,
        referral_code: provider.referralCode,
        current_location: provider.currentLocation,
        created_at: provider.createdAt
      }
    });

  } catch (error) {
    console.error('Get provider info error:', error);
    res.json({
      success: false,
      message: 'Server error while fetching provider info'
    });
  }
};

/**
 * GET PROVIDER VEHICLES
 * 
 * Returns list of vehicles registered to provider
 */
exports.get_provider_vehicle_list = async (req, res) => {
  try {
    const { provider_id } = req.body;

    if (!provider_id) {
      return res.json({
        success: false,
        message: 'Provider ID required'
      });
    }

    // Get provider's vehicles with details
    const providerVehiclesList = await db
      .select({
        providerVehicle: providerVehicles,
        vehicle: vehicles
      })
      .from(providerVehicles)
      .leftJoin(vehicles, eq(providerVehicles.vehicleId, vehicles.id))
      .where(eq(providerVehicles.providerId, provider_id));

    const formattedVehicles = providerVehiclesList.map(item => ({
      id: item.providerVehicle.id,
      vehicle_id: item.providerVehicle.vehicleId,
      vehicle_plate: item.providerVehicle.vehiclePlate,
      vehicle_model: item.providerVehicle.vehicleModel,
      vehicle_color: item.providerVehicle.color,
      is_active: item.providerVehicle.isActive,
      vehicle_details: item.vehicle ? {
        id: item.vehicle.id,
        vehicle_name: item.vehicle.vehicleName,
        vehicle_type: item.vehicle.vehicleType,
        seats: item.vehicle.seats
      } : null
    }));

    res.json({
      success: true,
      vehicles: formattedVehicles
    });

  } catch (error) {
    console.error('Get provider vehicles error:', error);
    res.json({
      success: false,
      message: 'Server error while fetching vehicles'
    });
  }
};

/**
 * GET PROVIDER EARNINGS
 * 
 * Returns earnings summary (daily, weekly)
 */
exports.get_provider_earnings = async (req, res) => {
  try {
    const { provider_id, period = 'weekly' } = req.body;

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

    let earningsData = [];

    if (period === 'daily') {
      // Get daily earnings
      earningsData = await db
        .select()
        .from(providerDailyEarnings)
        .where(eq(providerDailyEarnings.providerId, provider_id))
        .orderBy(desc(providerDailyEarnings.date))
        .limit(30); // Last 30 days
    } else {
      // Get weekly earnings
      earningsData = await db
        .select()
        .from(providerWeeklyEarnings)
        .where(eq(providerWeeklyEarnings.providerId, provider_id))
        .orderBy(desc(providerWeeklyEarnings.weekStartDate))
        .limit(12); // Last 12 weeks
    }

    // Calculate totals
    const totalEarnings = earningsData.reduce((sum, e) => sum + parseFloat(e.totalEarnings || 0), 0);
    const totalTrips = earningsData.reduce((sum, e) => sum + (e.totalTrips || 0), 0);

    res.json({
      success: true,
      period: period,
      total_earnings: totalEarnings.toFixed(2),
      total_trips: totalTrips,
      current_wallet_balance: provider.wallet,
      earnings: earningsData.map(e => ({
        date: period === 'daily' ? e.date : e.weekStartDate,
        earnings: e.totalEarnings,
        trips: e.totalTrips,
        commission: e.adminCommission
      }))
    });

  } catch (error) {
    console.error('Get provider earnings error:', error);
    res.json({
      success: false,
      message: 'Server error while fetching earnings'
    });
  }
};

/**
 * UPDATE PROVIDER DOCUMENTS
 * 
 * Upload/update provider documents (license, insurance, etc.)
 */
exports.update_provider_documents = async (req, res) => {
  try {
    const {
      provider_id,
      document_type,  // 'license', 'insurance', 'vehicle_registration', etc.
      document_url,
      document_number,
      expiry_date
    } = req.body;

    if (!provider_id || !document_type || !document_url) {
      return res.json({
        success: false,
        message: 'Provider ID, document type and document URL required'
      });
    }

    const provider = await findProviderById(provider_id);
    if (!provider) {
      return res.json({
        success: false,
        message: 'Provider not found'
      });
    }

    // Update provider document fields based on type
    const updateData = {};
    
    switch (document_type) {
      case 'license':
        updateData.licenseImage = document_url;
        updateData.licenseNumber = document_number || null;
        updateData.licenseExpiryDate = expiry_date || null;
        break;
      case 'insurance':
        updateData.insuranceImage = document_url;
        updateData.insuranceNumber = document_number || null;
        updateData.insuranceExpiryDate = expiry_date || null;
        break;
      case 'vehicle_registration':
        updateData.vehicleRegistrationImage = document_url;
        updateData.vehicleRegistrationNumber = document_number || null;
        break;
      default:
        return res.json({
          success: false,
          message: 'Invalid document type'
        });
    }

    await updateProvider(provider_id, updateData);

    res.json({
      success: true,
      message: 'Document uploaded successfully',
      document_type: document_type
    });

  } catch (error) {
    console.error('Update provider documents error:', error);
    res.json({
      success: false,
      message: 'Server error while updating documents'
    });
  }
};

/**
 * WITHDRAW EARNINGS
 * 
 * Provider withdraws money from wallet to bank account
 */
exports.withdraw_earnings = async (req, res) => {
  try {
    const { provider_id, amount } = req.body;

    if (!provider_id || !amount) {
      return res.json({
        success: false,
        message: 'Provider ID and amount required'
      });
    }

    const withdrawAmount = parseFloat(amount);
    if (isNaN(withdrawAmount) || withdrawAmount <= 0) {
      return res.json({
        success: false,
        message: 'Invalid amount'
      });
    }

    const provider = await findProviderById(provider_id);
    if (!provider) {
      return res.json({
        success: false,
        message: 'Provider not found'
      });
    }

    // CHECK: Sufficient balance
    const currentBalance = parseFloat(provider.wallet || 0);
    if (currentBalance < withdrawAmount) {
      return res.json({
        success: false,
        message: 'Insufficient balance'
      });
    }

    // CREATE TRANSFER HISTORY RECORD
    const transferData = {
      providerId: provider_id,
      amount: withdrawAmount,
      transferStatus: 'pending',
      requestedAt: new Date()
    };

    const transfer = await db.insert(transferHistory).values(transferData).returning();

    // UPDATE PROVIDER WALLET (deduct amount)
    await db
      .update(providers)
      .set({
        wallet: sql`${providers.wallet} - ${withdrawAmount}`,
        updatedAt: new Date()
      })
      .where(eq(providers.id, provider_id));

    res.json({
      success: true,
      message: 'Withdrawal request submitted successfully',
      transfer_id: transfer[0].id,
      amount: withdrawAmount,
      status: 'pending',
      new_balance: (currentBalance - withdrawAmount).toFixed(2)
    });

  } catch (error) {
    console.error('Withdraw earnings error:', error);
    res.json({
      success: false,
      message: 'Server error while processing withdrawal'
    });
  }
};
