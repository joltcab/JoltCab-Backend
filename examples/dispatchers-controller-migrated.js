/**
 * DISPATCHERS CONTROLLER - PostgreSQL/Drizzle Migration Examples
 * 
 * This file demonstrates migration of 8 dispatcher management functions:
 * 1. dispatcher_register - Register new dispatcher account
 * 2. dispatcher_login - Dispatcher login authentication
 * 3. list_pending_trips - List all pending trip requests
 * 4. list_available_providers - List available providers near location
 * 5. assign_provider_to_trip - Manually assign provider to trip
 * 6. get_active_trips - Monitor all active trips
 * 7. cancel_trip_as_dispatcher - Cancel trip as dispatcher
 * 8. get_dispatcher_stats - Get dispatcher performance stats
 * 
 * Pattern: Manual dispatch and trip assignment system
 */

const { db } = require('../db');
const { 
  dispatchers, trips, providers, users, serviceTypes
} = require('../db/schema');
const { eq, and, desc, sql, or, lt, gte } = require('drizzle-orm');
const bcrypt = require('bcryptjs');
const crypto = require('crypto');

/**
 * Helper Functions
 */

function generateToken(length = 32) {
  return crypto.randomBytes(length).toString('hex');
}

/**
 * Calculate distance between two coordinates (Haversine formula)
 * Returns distance in kilometers
 */
function calculateDistance(lat1, lon1, lat2, lon2) {
  const R = 6371; // Earth's radius in km
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
            Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
            Math.sin(dLon/2) * Math.sin(dLon/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return R * c;
}

/**
 * DISPATCHER REGISTER
 * 
 * Register a new dispatcher account
 */
exports.dispatcher_register = async (req, res) => {
  try {
    const {
      first_name,
      last_name,
      email,
      phone,
      password,
      country_id,
      city_id
    } = req.body;

    if (!first_name || !last_name || !email || !password || !phone) {
      return res.json({
        success: false,
        message: 'All fields are required'
      });
    }

    // CHECK: Email already exists
    const existingEmail = await db
      .select()
      .from(dispatchers)
      .where(eq(dispatchers.email, email.toLowerCase().trim()))
      .limit(1);

    if (existingEmail.length > 0) {
      return res.json({
        success: false,
        message: 'Email already registered'
      });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);
    const token = generateToken();

    // Generate unique_id
    const lastDispatcher = await db
      .select({ id: dispatchers.id })
      .from(dispatchers)
      .orderBy(desc(dispatchers.id))
      .limit(1);

    const uniqueId = lastDispatcher.length > 0 ? lastDispatcher[0].id + 1 : 1;

    // CREATE DISPATCHER
    const newDispatcher = await db.insert(dispatchers).values({
      uniqueId: uniqueId,
      firstName: first_name.trim(),
      lastName: last_name.trim(),
      email: email.toLowerCase().trim(),
      phone: phone,
      password: hashedPassword,
      countryId: country_id,
      cityId: city_id,
      isApproved: 0, // Pending approval
      token: token
    }).returning();

    res.json({
      success: true,
      message: 'Dispatcher account created. Awaiting admin approval.',
      dispatcher: {
        id: newDispatcher[0].id,
        name: `${newDispatcher[0].firstName} ${newDispatcher[0].lastName}`,
        email: newDispatcher[0].email
      }
    });

  } catch (error) {
    console.error('Dispatcher register error:', error);
    res.json({
      success: false,
      message: 'Server error while registering dispatcher'
    });
  }
};

/**
 * DISPATCHER LOGIN
 * 
 * Authenticate dispatcher account
 */
exports.dispatcher_login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.json({
        success: false,
        message: 'Email and password are required'
      });
    }

    // Find dispatcher by email
    const dispatcher = await db
      .select()
      .from(dispatchers)
      .where(eq(dispatchers.email, email.toLowerCase().trim()))
      .limit(1);

    if (dispatcher.length === 0) {
      return res.json({
        success: false,
        message: 'Email not registered'
      });
    }

    const disp = dispatcher[0];

    // Verify password
    const passwordMatch = await bcrypt.compare(password, disp.password);

    if (!passwordMatch) {
      return res.json({
        success: false,
        message: 'Invalid password'
      });
    }

    // Check if approved
    if (disp.isApproved !== 1) {
      return res.json({
        success: false,
        message: 'Dispatcher account pending admin approval'
      });
    }

    // Generate new session token
    const newToken = generateToken();
    await db
      .update(dispatchers)
      .set({ 
        token: newToken,
        lastLogin: new Date(),
        updatedAt: new Date()
      })
      .where(eq(dispatchers.id, disp.id));

    res.json({
      success: true,
      message: 'Login successful',
      token: newToken,
      dispatcher: {
        id: disp.id,
        name: `${disp.firstName} ${disp.lastName}`,
        email: disp.email
      }
    });

  } catch (error) {
    console.error('Dispatcher login error:', error);
    res.json({
      success: false,
      message: 'Server error during login'
    });
  }
};

/**
 * LIST PENDING TRIPS
 * 
 * Get all trip requests waiting for provider assignment
 */
exports.list_pending_trips = async (req, res) => {
  try {
    const { dispatcher_id, city_id, page = 1, limit = 50 } = req.body;

    if (!dispatcher_id) {
      return res.json({
        success: false,
        message: 'Dispatcher ID required'
      });
    }

    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const offset = (pageNum - 1) * limitNum;

    // Build query for pending trips
    let query = db
      .select({
        trip: trips,
        user: {
          id: users.id,
          firstName: users.firstName,
          lastName: users.lastName,
          phone: users.phone
        },
        serviceType: {
          id: serviceTypes.id,
          name: serviceTypes.name
        }
      })
      .from(trips)
      .leftJoin(users, eq(trips.userId, users.id))
      .leftJoin(serviceTypes, eq(trips.serviceTypeId, serviceTypes.id));

    // Filter pending trips (no provider assigned)
    const conditions = [
      eq(trips.isProviderAccepted, 0),
      eq(trips.isTripCompleted, 0),
      eq(trips.isTripCancelled, 0),
      or(
        eq(trips.providerId, null),
        eq(trips.providerId, 0)
      )
    ];

    if (city_id) {
      conditions.push(eq(trips.cityId, city_id));
    }

    query = query.where(and(...conditions));

    const pendingTrips = await query
      .orderBy(trips.createdAt) // Oldest first (FIFO)
      .limit(limitNum)
      .offset(offset);

    // Get total count
    let countQuery = db
      .select({ count: sql<number>`count(*)` })
      .from(trips)
      .where(and(...conditions));

    const totalCount = await countQuery;

    res.json({
      success: true,
      page: pageNum,
      limit: limitNum,
      total: totalCount[0]?.count || 0,
      pending_trips: pendingTrips.map(item => ({
        id: item.trip.id,
        unique_id: item.trip.uniqueId,
        user_name: item.user ? `${item.user.firstName} ${item.user.lastName}` : 'Guest',
        user_phone: item.user?.phone || 'N/A',
        service_type: item.serviceType?.name || 'Standard',
        pickup_address: item.trip.sourceAddress,
        destination_address: item.trip.destinationAddress,
        pickup_lat: item.trip.sourceLatitude,
        pickup_lng: item.trip.sourceLongitude,
        is_scheduled: item.trip.isScheduled === 1,
        scheduled_time: item.trip.scheduledTime,
        waiting_time: Math.floor((new Date() - new Date(item.trip.createdAt)) / 60000), // minutes
        created_at: item.trip.createdAt
      }))
    });

  } catch (error) {
    console.error('List pending trips error:', error);
    res.json({
      success: false,
      message: 'Server error while fetching pending trips'
    });
  }
};

/**
 * LIST AVAILABLE PROVIDERS
 * 
 * Get providers available near trip pickup location
 */
exports.list_available_providers = async (req, res) => {
  try {
    const {
      dispatcher_id,
      trip_id,
      pickup_latitude,
      pickup_longitude,
      radius = 10 // Search radius in km
    } = req.body;

    if (!dispatcher_id || (!trip_id && (!pickup_latitude || !pickup_longitude))) {
      return res.json({
        success: false,
        message: 'Dispatcher ID and trip location required'
      });
    }

    let lat = pickup_latitude;
    let lng = pickup_longitude;

    // If trip_id provided, get trip location
    if (trip_id) {
      const trip = await db
        .select()
        .from(trips)
        .where(eq(trips.id, trip_id))
        .limit(1);

      if (trip.length > 0) {
        lat = trip[0].sourceLatitude;
        lng = trip[0].sourceLongitude;
      }
    }

    // Get available providers
    const availableProviders = await db
      .select()
      .from(providers)
      .where(
        and(
          eq(providers.isApproved, 1),
          eq(providers.isAvailable, 1),
          eq(providers.isActive, 1)
        )
      )
      .limit(100); // Get nearby providers

    // Calculate distance for each provider and filter by radius
    const providersWithDistance = availableProviders
      .map(provider => {
        const distance = calculateDistance(
          lat,
          lng,
          provider.latitude || 0,
          provider.longitude || 0
        );

        return {
          ...provider,
          distance: distance
        };
      })
      .filter(p => p.distance <= radius)
      .sort((a, b) => a.distance - b.distance);

    res.json({
      success: true,
      search_location: { latitude: lat, longitude: lng },
      radius_km: radius,
      total: providersWithDistance.length,
      providers: providersWithDistance.map(p => ({
        id: p.id,
        name: `${p.firstName} ${p.lastName}`,
        phone: p.phone,
        rating: p.rate,
        vehicle_model: p.vehicleModel || 'N/A',
        vehicle_plate: p.vehiclePlateNumber || 'N/A',
        distance_km: p.distance.toFixed(2),
        current_location: {
          latitude: p.latitude,
          longitude: p.longitude
        }
      }))
    });

  } catch (error) {
    console.error('List available providers error:', error);
    res.json({
      success: false,
      message: 'Server error while fetching available providers'
    });
  }
};

/**
 * ASSIGN PROVIDER TO TRIP
 * 
 * Manually assign a provider to a trip request
 */
exports.assign_provider_to_trip = async (req, res) => {
  try {
    const { dispatcher_id, trip_id, provider_id } = req.body;

    if (!dispatcher_id || !trip_id || !provider_id) {
      return res.json({
        success: false,
        message: 'Dispatcher ID, trip ID and provider ID required'
      });
    }

    // Verify trip exists and is pending
    const trip = await db
      .select()
      .from(trips)
      .where(eq(trips.id, trip_id))
      .limit(1);

    if (trip.length === 0) {
      return res.json({
        success: false,
        message: 'Trip not found'
      });
    }

    if (trip[0].isProviderAccepted === 1) {
      return res.json({
        success: false,
        message: 'Trip already has an assigned provider'
      });
    }

    // Verify provider exists and is available
    const provider = await db
      .select()
      .from(providers)
      .where(eq(providers.id, provider_id))
      .limit(1);

    if (provider.length === 0) {
      return res.json({
        success: false,
        message: 'Provider not found'
      });
    }

    if (provider[0].isAvailable !== 1) {
      return res.json({
        success: false,
        message: 'Provider is not available'
      });
    }

    // Assign provider to trip
    const updated = await db
      .update(trips)
      .set({
        providerId: provider_id,
        isProviderAccepted: 1,
        providerAcceptedAt: new Date(),
        dispatcherId: dispatcher_id, // Track who assigned
        updatedAt: new Date()
      })
      .where(eq(trips.id, trip_id))
      .returning();

    // Update provider status to busy
    await db
      .update(providers)
      .set({
        isAvailable: 0,
        currentTripId: trip_id,
        updatedAt: new Date()
      })
      .where(eq(providers.id, provider_id));

    // TODO: Send notification to provider and user

    res.json({
      success: true,
      message: 'Provider assigned to trip successfully',
      trip: {
        id: updated[0].id,
        unique_id: updated[0].uniqueId,
        provider_id: provider_id,
        provider_name: `${provider[0].firstName} ${provider[0].lastName}`
      }
    });

  } catch (error) {
    console.error('Assign provider error:', error);
    res.json({
      success: false,
      message: 'Server error while assigning provider'
    });
  }
};

/**
 * GET ACTIVE TRIPS
 * 
 * Monitor all active trips in progress
 */
exports.get_active_trips = async (req, res) => {
  try {
    const { dispatcher_id, city_id, page = 1, limit = 50 } = req.body;

    if (!dispatcher_id) {
      return res.json({
        success: false,
        message: 'Dispatcher ID required'
      });
    }

    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const offset = (pageNum - 1) * limitNum;

    // Query active trips
    let query = db
      .select({
        trip: trips,
        user: {
          id: users.id,
          firstName: users.firstName,
          lastName: users.lastName,
          phone: users.phone
        },
        provider: {
          id: providers.id,
          firstName: providers.firstName,
          lastName: providers.lastName,
          phone: providers.phone
        }
      })
      .from(trips)
      .leftJoin(users, eq(trips.userId, users.id))
      .leftJoin(providers, eq(trips.providerId, providers.id));

    // Active trips filter
    const conditions = [
      eq(trips.isProviderAccepted, 1),
      eq(trips.isTripCompleted, 0),
      eq(trips.isTripCancelled, 0)
    ];

    if (city_id) {
      conditions.push(eq(trips.cityId, city_id));
    }

    query = query.where(and(...conditions));

    const activeTrips = await query
      .orderBy(desc(trips.providerAcceptedAt))
      .limit(limitNum)
      .offset(offset);

    // Total count
    const totalCount = await db
      .select({ count: sql<number>`count(*)` })
      .from(trips)
      .where(and(...conditions));

    res.json({
      success: true,
      page: pageNum,
      limit: limitNum,
      total: totalCount[0]?.count || 0,
      active_trips: activeTrips.map(item => ({
        id: item.trip.id,
        unique_id: item.trip.uniqueId,
        user_name: item.user ? `${item.user.firstName} ${item.user.lastName}` : 'Guest',
        user_phone: item.user?.phone,
        provider_name: item.provider ? `${item.provider.firstName} ${item.provider.lastName}` : 'N/A',
        provider_phone: item.provider?.phone,
        pickup_address: item.trip.sourceAddress,
        destination_address: item.trip.destinationAddress,
        started_at: item.trip.providerAcceptedAt,
        duration_minutes: Math.floor((new Date() - new Date(item.trip.providerAcceptedAt)) / 60000)
      }))
    });

  } catch (error) {
    console.error('Get active trips error:', error);
    res.json({
      success: false,
      message: 'Server error while fetching active trips'
    });
  }
};

/**
 * CANCEL TRIP AS DISPATCHER
 * 
 * Dispatcher cancels a trip
 */
exports.cancel_trip_as_dispatcher = async (req, res) => {
  try {
    const { dispatcher_id, trip_id, cancel_reason } = req.body;

    if (!dispatcher_id || !trip_id) {
      return res.json({
        success: false,
        message: 'Dispatcher ID and trip ID required'
      });
    }

    // Check trip exists and is not completed
    const trip = await db
      .select()
      .from(trips)
      .where(eq(trips.id, trip_id))
      .limit(1);

    if (trip.length === 0) {
      return res.json({
        success: false,
        message: 'Trip not found'
      });
    }

    if (trip[0].isTripCompleted === 1) {
      return res.json({
        success: false,
        message: 'Cannot cancel completed trip'
      });
    }

    if (trip[0].isTripCancelled === 1) {
      return res.json({
        success: false,
        message: 'Trip already cancelled'
      });
    }

    // Cancel trip
    await db
      .update(trips)
      .set({
        isTripCancelled: 1,
        cancelledBy: 'dispatcher',
        cancelReason: cancel_reason || 'Cancelled by dispatcher',
        cancelledAt: new Date(),
        updatedAt: new Date()
      })
      .where(eq(trips.id, trip_id));

    // If provider was assigned, free them
    if (trip[0].providerId) {
      await db
        .update(providers)
        .set({
          isAvailable: 1,
          currentTripId: null,
          updatedAt: new Date()
        })
        .where(eq(providers.id, trip[0].providerId));
    }

    // TODO: Send cancellation notifications

    res.json({
      success: true,
      message: 'Trip cancelled successfully'
    });

  } catch (error) {
    console.error('Cancel trip error:', error);
    res.json({
      success: false,
      message: 'Server error while cancelling trip'
    });
  }
};

/**
 * GET DISPATCHER STATS
 * 
 * Get dispatcher performance statistics
 */
exports.get_dispatcher_stats = async (req, res) => {
  try {
    const { dispatcher_id, date_from, date_to } = req.body;

    if (!dispatcher_id) {
      return res.json({
        success: false,
        message: 'Dispatcher ID required'
      });
    }

    // Build date conditions
    const conditions = [eq(trips.dispatcherId, dispatcher_id)];
    if (date_from) conditions.push(gte(trips.createdAt, new Date(date_from)));
    if (date_to) conditions.push(lt(trips.createdAt, new Date(date_to)));

    // Get statistics
    const stats = await db
      .select({
        totalAssigned: sql<number>`count(*)`,
        completed: sql<number>`count(CASE WHEN ${trips.isTripCompleted} = 1 THEN 1 END)`,
        cancelled: sql<number>`count(CASE WHEN ${trips.isTripCancelled} = 1 THEN 1 END)`,
        totalRevenue: sql<string>`sum(CASE WHEN ${trips.isTripCompleted} = 1 THEN ${trips.totalFare} ELSE 0 END)`,
        avgResponseTime: sql<string>`avg(EXTRACT(EPOCH FROM (provider_accepted_at - created_at)))`
      })
      .from(trips)
      .where(and(...conditions));

    res.json({
      success: true,
      period: {
        from: date_from || 'All time',
        to: date_to || 'Present'
      },
      stats: {
        trips_assigned: stats[0]?.totalAssigned || 0,
        trips_completed: stats[0]?.completed || 0,
        trips_cancelled: stats[0]?.cancelled || 0,
        total_revenue: parseFloat(stats[0]?.totalRevenue || '0').toFixed(2),
        avg_response_time_seconds: parseFloat(stats[0]?.avgResponseTime || '0').toFixed(2),
        success_rate: stats[0]?.totalAssigned > 0 ?
          ((stats[0].completed / stats[0].totalAssigned) * 100).toFixed(2) : '0.00'
      }
    });

  } catch (error) {
    console.error('Get dispatcher stats error:', error);
    res.json({
      success: false,
      message: 'Server error while fetching statistics'
    });
  }
};
