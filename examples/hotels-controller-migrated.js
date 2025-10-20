/**
 * HOTELS CONTROLLER - PostgreSQL/Drizzle Migration Examples
 * 
 * This file demonstrates migration of 8 hotel management functions:
 * 1. hotel_register - Register new hotel account
 * 2. hotel_login - Hotel login authentication
 * 3. get_hotel_profile - Get hotel profile details
 * 4. update_hotel_profile - Update hotel information
 * 5. list_hotel_guests - List all hotel guests
 * 6. create_hotel_trip - Create trip for hotel guest
 * 7. get_hotel_trips - Get all hotel trips
 * 8. hotel_trip_stats - Get hotel trip statistics
 * 
 * Pattern: B2B hotel guest transportation management
 */

const { db } = require('../db');
const { 
  hotels, users, trips, providers
} = require('../db/schema');
const { eq, and, desc, sql, gte, lte } = require('drizzle-orm');
const bcrypt = require('bcryptjs');
const crypto = require('crypto');

/**
 * Helper Functions
 */

function generateToken(length = 32) {
  return crypto.randomBytes(length).toString('hex');
}

/**
 * HOTEL REGISTER
 * 
 * Register a new hotel account
 */
exports.hotel_register = async (req, res) => {
  try {
    const {
      hotel_name,
      email,
      phone,
      password,
      country_id,
      city_id,
      country_phone_code,
      country_name,
      city_name,
      address,
      latitude,
      longitude
    } = req.body;

    if (!hotel_name || !email || !password || !phone) {
      return res.json({
        success: false,
        message: 'Hotel name, email, phone and password are required'
      });
    }

    // CHECK: Email already exists
    const existingEmail = await db
      .select()
      .from(hotels)
      .where(eq(hotels.email, email.toLowerCase().trim()))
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
      .from(hotels)
      .where(eq(hotels.phone, phone))
      .limit(1);

    if (existingPhone.length > 0) {
      return res.json({
        success: false,
        message: 'Phone number already registered'
      });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);
    const token = generateToken();

    // Generate unique_id
    const lastHotel = await db
      .select({ id: hotels.id })
      .from(hotels)
      .orderBy(desc(hotels.id))
      .limit(1);

    const uniqueId = lastHotel.length > 0 ? lastHotel[0].id + 1 : 1;

    // CREATE HOTEL
    const newHotel = await db.insert(hotels).values({
      uniqueId: uniqueId,
      hotelName: hotel_name.trim(),
      email: email.toLowerCase().trim(),
      phone: phone,
      password: hashedPassword,
      countryPhoneCode: country_phone_code || '',
      country: country_name || '',
      countryId: country_id,
      city: city_name || '',
      cityId: city_id,
      address: address || '',
      latitude: latitude || 0,
      longitude: longitude || 0,
      token: token
    }).returning();

    // TODO: Send registration email notification

    res.json({
      success: true,
      message: 'Hotel account registered successfully',
      hotel: {
        id: newHotel[0].id,
        name: newHotel[0].hotelName,
        email: newHotel[0].email,
        city: newHotel[0].city
      }
    });

  } catch (error) {
    console.error('Hotel register error:', error);
    res.json({
      success: false,
      message: 'Server error while registering hotel account'
    });
  }
};

/**
 * HOTEL LOGIN
 * 
 * Authenticate hotel account
 */
exports.hotel_login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.json({
        success: false,
        message: 'Email and password are required'
      });
    }

    // Find hotel by email
    const hotel = await db
      .select()
      .from(hotels)
      .where(eq(hotels.email, email.toLowerCase().trim()))
      .limit(1);

    if (hotel.length === 0) {
      return res.json({
        success: false,
        message: 'Email not registered'
      });
    }

    const htl = hotel[0];

    // Verify password
    const passwordMatch = await bcrypt.compare(password, htl.password);

    if (!passwordMatch) {
      return res.json({
        success: false,
        message: 'Invalid password'
      });
    }

    // Generate new session token
    const newToken = generateToken();
    await db
      .update(hotels)
      .set({ token: newToken, updatedAt: new Date() })
      .where(eq(hotels.id, htl.id));

    res.json({
      success: true,
      message: 'Login successful',
      token: newToken,
      hotel: {
        id: htl.id,
        name: htl.hotelName,
        email: htl.email,
        phone: htl.phone,
        address: htl.address,
        city: htl.city,
        country: htl.country
      }
    });

  } catch (error) {
    console.error('Hotel login error:', error);
    res.json({
      success: false,
      message: 'Server error during login'
    });
  }
};

/**
 * GET HOTEL PROFILE
 * 
 * Get hotel profile details with statistics
 */
exports.get_hotel_profile = async (req, res) => {
  try {
    const { hotel_id } = req.body;

    if (!hotel_id) {
      return res.json({
        success: false,
        message: 'Hotel ID required'
      });
    }

    const hotel = await db
      .select()
      .from(hotels)
      .where(eq(hotels.id, hotel_id))
      .limit(1);

    if (hotel.length === 0) {
      return res.json({
        success: false,
        message: 'Hotel not found'
      });
    }

    const htl = hotel[0];

    // Get trip statistics for this hotel
    // Assuming trips have hotelId field (may need to add to schema)
    const tripStats = await db
      .select({
        total: sql<number>`count(*)`,
        completed: sql<number>`count(CASE WHEN ${trips.isTripCompleted} = 1 THEN 1 END)`,
        totalSpent: sql<string>`sum(CASE WHEN ${trips.isTripCompleted} = 1 THEN ${trips.totalFare} ELSE 0 END)`
      })
      .from(trips)
      .where(eq(trips.hotelId, hotel_id));

    res.json({
      success: true,
      hotel: {
        id: htl.id,
        name: htl.hotelName,
        email: htl.email,
        phone: htl.phone,
        country: htl.country,
        city: htl.city,
        address: htl.address,
        latitude: htl.latitude,
        longitude: htl.longitude,
        created_at: htl.createdAt
      },
      stats: {
        total_trips: tripStats[0]?.total || 0,
        completed_trips: tripStats[0]?.completed || 0,
        total_spent: parseFloat(tripStats[0]?.totalSpent || '0').toFixed(2)
      }
    });

  } catch (error) {
    console.error('Get hotel profile error:', error);
    res.json({
      success: false,
      message: 'Server error while fetching profile'
    });
  }
};

/**
 * UPDATE HOTEL PROFILE
 * 
 * Update hotel information
 */
exports.update_hotel_profile = async (req, res) => {
  try {
    const {
      hotel_id,
      hotel_name,
      phone,
      address,
      city,
      latitude,
      longitude
    } = req.body;

    if (!hotel_id) {
      return res.json({
        success: false,
        message: 'Hotel ID required'
      });
    }

    // Build update object
    const updateData = { updatedAt: new Date() };
    if (hotel_name) updateData.hotelName = hotel_name.trim();
    if (phone) updateData.phone = phone;
    if (address) updateData.address = address;
    if (city) updateData.city = city;
    if (latitude !== undefined) updateData.latitude = parseFloat(latitude);
    if (longitude !== undefined) updateData.longitude = parseFloat(longitude);

    const updated = await db
      .update(hotels)
      .set(updateData)
      .where(eq(hotels.id, hotel_id))
      .returning();

    if (updated.length === 0) {
      return res.json({
        success: false,
        message: 'Hotel not found'
      });
    }

    res.json({
      success: true,
      message: 'Hotel profile updated successfully',
      hotel: {
        id: updated[0].id,
        name: updated[0].hotelName,
        phone: updated[0].phone,
        address: updated[0].address
      }
    });

  } catch (error) {
    console.error('Update hotel profile error:', error);
    res.json({
      success: false,
      message: 'Server error while updating profile'
    });
  }
};

/**
 * LIST HOTEL GUESTS
 * 
 * Get list of users who have booked trips from this hotel
 */
exports.list_hotel_guests = async (req, res) => {
  try {
    const { hotel_id, page = 1, limit = 50 } = req.body;

    if (!hotel_id) {
      return res.json({
        success: false,
        message: 'Hotel ID required'
      });
    }

    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const offset = (pageNum - 1) * limitNum;

    // Get unique guests with trip count
    const guests = await db
      .select({
        user: users,
        tripCount: sql<number>`count(${trips.id})`,
        lastTrip: sql<Date>`max(${trips.createdAt})`
      })
      .from(trips)
      .innerJoin(users, eq(trips.userId, users.id))
      .where(eq(trips.hotelId, hotel_id))
      .groupBy(users.id)
      .orderBy(desc(sql`max(${trips.createdAt})`))
      .limit(limitNum)
      .offset(offset);

    // Get total unique guests count
    const totalCount = await db
      .select({ count: sql<number>`count(DISTINCT ${trips.userId})` })
      .from(trips)
      .where(eq(trips.hotelId, hotel_id));

    res.json({
      success: true,
      page: pageNum,
      limit: limitNum,
      total: totalCount[0]?.count || 0,
      guests: guests.map(item => ({
        id: item.user.id,
        name: `${item.user.firstName} ${item.user.lastName}`,
        email: item.user.email,
        phone: item.user.phone,
        total_trips: item.tripCount,
        last_trip: item.lastTrip
      }))
    });

  } catch (error) {
    console.error('List hotel guests error:', error);
    res.json({
      success: false,
      message: 'Server error while fetching guests'
    });
  }
};

/**
 * CREATE HOTEL TRIP
 * 
 * Create a trip for hotel guest
 */
exports.create_hotel_trip = async (req, res) => {
  try {
    const {
      hotel_id,
      guest_name,
      guest_phone,
      pickup_address,
      destination_address,
      pickup_latitude,
      pickup_longitude,
      destination_latitude,
      destination_longitude,
      service_type_id,
      scheduled_time
    } = req.body;

    if (!hotel_id || !pickup_address || !destination_address) {
      return res.json({
        success: false,
        message: 'Hotel ID, pickup and destination addresses are required'
      });
    }

    // Verify hotel exists
    const hotel = await db
      .select()
      .from(hotels)
      .where(eq(hotels.id, hotel_id))
      .limit(1);

    if (hotel.length === 0) {
      return res.json({
        success: false,
        message: 'Hotel not found'
      });
    }

    // Generate unique trip ID
    const lastTrip = await db
      .select({ id: trips.id })
      .from(trips)
      .orderBy(desc(trips.id))
      .limit(1);

    const uniqueId = lastTrip.length > 0 ? lastTrip[0].id + 1 : 1;

    // Create trip
    const newTrip = await db.insert(trips).values({
      uniqueId: uniqueId,
      hotelId: hotel_id,
      // userId can be null if guest is not registered
      sourceAddress: pickup_address,
      destinationAddress: destination_address,
      sourceLatitude: pickup_latitude || 0,
      sourceLongitude: pickup_longitude || 0,
      destinationLatitude: destination_latitude || 0,
      destinationLongitude: destination_longitude || 0,
      serviceTypeId: service_type_id,
      isScheduled: scheduled_time ? 1 : 0,
      scheduledTime: scheduled_time ? new Date(scheduled_time) : null,
      isTripCompleted: 0,
      isTripCancelled: 0,
      isProviderAccepted: 0,
      // Store guest info in JSON field if available
      tripRequestData: JSON.stringify({
        guest_name: guest_name || '',
        guest_phone: guest_phone || ''
      })
    }).returning();

    res.json({
      success: true,
      message: 'Trip request created successfully',
      trip: {
        id: newTrip[0].id,
        unique_id: newTrip[0].uniqueId,
        pickup: pickup_address,
        destination: destination_address,
        is_scheduled: newTrip[0].isScheduled === 1,
        scheduled_time: newTrip[0].scheduledTime
      }
    });

  } catch (error) {
    console.error('Create hotel trip error:', error);
    res.json({
      success: false,
      message: 'Server error while creating trip'
    });
  }
};

/**
 * GET HOTEL TRIPS
 * 
 * Get all trips created by hotel
 */
exports.get_hotel_trips = async (req, res) => {
  try {
    const { hotel_id, page = 1, limit = 50, status, date_from, date_to } = req.body;

    if (!hotel_id) {
      return res.json({
        success: false,
        message: 'Hotel ID required'
      });
    }

    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const offset = (pageNum - 1) * limitNum;

    // Build base query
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
      .leftJoin(providers, eq(trips.providerId, providers.id));

    // Apply filters
    const conditions = [eq(trips.hotelId, hotel_id)];

    if (status === 'completed') {
      conditions.push(eq(trips.isTripCompleted, 1));
    } else if (status === 'cancelled') {
      conditions.push(eq(trips.isTripCancelled, 1));
    } else if (status === 'active') {
      conditions.push(eq(trips.isTripCompleted, 0));
      conditions.push(eq(trips.isTripCancelled, 0));
    }

    if (date_from) {
      conditions.push(gte(trips.createdAt, new Date(date_from)));
    }
    if (date_to) {
      conditions.push(lte(trips.createdAt, new Date(date_to)));
    }

    query = query.where(and(...conditions));

    const tripsList = await query
      .orderBy(desc(trips.createdAt))
      .limit(limitNum)
      .offset(offset);

    // Get total count with same filters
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
      trips: tripsList.map(item => ({
        id: item.trip.id,
        unique_id: item.trip.uniqueId,
        guest_name: item.user ? 
          `${item.user.firstName} ${item.user.lastName}` : 
          JSON.parse(item.trip.tripRequestData || '{}').guest_name || 'N/A',
        provider_name: item.provider ? 
          `${item.provider.firstName} ${item.provider.lastName}` : 'Pending',
        source_address: item.trip.sourceAddress,
        destination_address: item.trip.destinationAddress,
        total_fare: item.trip.totalFare,
        status: item.trip.isTripCompleted === 1 ? 'completed' :
                item.trip.isTripCancelled === 1 ? 'cancelled' : 'active',
        is_scheduled: item.trip.isScheduled === 1,
        scheduled_time: item.trip.scheduledTime,
        created_at: item.trip.createdAt
      }))
    });

  } catch (error) {
    console.error('Get hotel trips error:', error);
    res.json({
      success: false,
      message: 'Server error while fetching trips'
    });
  }
};

/**
 * HOTEL TRIP STATS
 * 
 * Get detailed statistics for hotel trips
 */
exports.hotel_trip_stats = async (req, res) => {
  try {
    const { hotel_id, date_from, date_to } = req.body;

    if (!hotel_id) {
      return res.json({
        success: false,
        message: 'Hotel ID required'
      });
    }

    // Build conditions
    const conditions = [eq(trips.hotelId, hotel_id)];
    if (date_from) conditions.push(gte(trips.createdAt, new Date(date_from)));
    if (date_to) conditions.push(lte(trips.createdAt, new Date(date_to)));

    // Get overall stats
    const stats = await db
      .select({
        total: sql<number>`count(*)`,
        completed: sql<number>`count(CASE WHEN ${trips.isTripCompleted} = 1 THEN 1 END)`,
        cancelled: sql<number>`count(CASE WHEN ${trips.isTripCancelled} = 1 THEN 1 END)`,
        active: sql<number>`count(CASE WHEN ${trips.isTripCompleted} = 0 AND ${trips.isTripCancelled} = 0 THEN 1 END)`,
        totalRevenue: sql<string>`sum(CASE WHEN ${trips.isTripCompleted} = 1 THEN ${trips.totalFare} ELSE 0 END)`,
        avgFare: sql<string>`avg(CASE WHEN ${trips.isTripCompleted} = 1 THEN ${trips.totalFare} END)`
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
        total_trips: stats[0]?.total || 0,
        completed_trips: stats[0]?.completed || 0,
        cancelled_trips: stats[0]?.cancelled || 0,
        active_trips: stats[0]?.active || 0,
        total_revenue: parseFloat(stats[0]?.totalRevenue || '0').toFixed(2),
        average_fare: parseFloat(stats[0]?.avgFare || '0').toFixed(2),
        completion_rate: stats[0]?.total > 0 ? 
          ((stats[0].completed / stats[0].total) * 100).toFixed(2) : '0.00'
      }
    });

  } catch (error) {
    console.error('Hotel trip stats error:', error);
    res.json({
      success: false,
      message: 'Server error while fetching statistics'
    });
  }
};
