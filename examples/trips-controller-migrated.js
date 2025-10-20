/**
 * TRIPS CONTROLLER - PostgreSQL/Drizzle Migration Examples
 * 
 * This file demonstrates migration of 3 critical trip functions:
 * 1. create_trip - Create a new trip request
 * 2. user_get_trip_status - Get current trip status for user
 * 3. user_tripdetail - Get full trip details
 * 
 * Pattern: Async/await, helper functions, type-safe queries, better error handling
 */

const { db } = require('../db');
const { 
  trips, users, providers, tripServices, serviceTypes, 
  tripLocations, walletHistory, paymentTransactions, promoCodes
} = require('../db/schema');
const { 
  findUserById, 
  findTripById, 
  createTrip, 
  updateTrip,
  findServiceTypeById, 
  findTripServiceByServiceTypeId,
  findPromoCodeByCode,
  createTripLocation,
  generateUniqueIdForTable 
} = require('../db/auth-helpers');
const { eq, and, or, desc, sql } = require('drizzle-orm');

/**
 * CREATE TRIP
 * 
 * Creates a new trip request with all validations and calculations
 * 
 * BEFORE (MongoDB): 150+ lines with nested callbacks, hard to follow
 * AFTER (PostgreSQL): Clean async/await, reusable helpers, fail-fast validation
 */
exports.create_trip = async (req, res) => {
  try {
    const {
      user_id,
      service_type_id,
      source_location,
      destination_location,
      source_address,
      destination_address,
      promo_code,
      payment_mode,
      wallet_payment
    } = req.body;

    // VALIDATION: Check required fields
    if (!user_id || !service_type_id || !source_location || !destination_location) {
      return res.json({
        success: false,
        error_code: 701,
        message: 'Missing required fields'
      });
    }

    // VALIDATION: Check user exists
    const user = await findUserById(user_id);
    if (!user) {
      return res.json({
        success: false,
        error_code: 702,
        message: 'User not found'
      });
    }

    // VALIDATION: Check service type exists and is active
    const serviceType = await findServiceTypeById(service_type_id);
    if (!serviceType || !serviceType.isActive) {
      return res.json({
        success: false,
        error_code: 703,
        message: 'Service type not available'
      });
    }

    // Get trip service configuration for fare calculation
    const tripService = await findTripServiceByServiceTypeId(service_type_id);
    if (!tripService) {
      return res.json({
        success: false,
        error_code: 704,
        message: 'Service configuration not found'
      });
    }

    // FARE CALCULATION
    // In production, use Google Maps Distance Matrix API for accurate distance/time
    // For now, using simplified calculation
    const estimatedDistance = calculateDistance(source_location, destination_location);
    const estimatedTime = Math.ceil(estimatedDistance / 30); // Assuming 30 km/h avg speed
    
    const baseFare = parseFloat(tripService.baseFare) || 0;
    const perKmFare = parseFloat(tripService.perKmFare) || 0;
    const perMinuteFare = parseFloat(tripService.perMinuteFare) || 0;
    
    let totalFare = baseFare + (estimatedDistance * perKmFare) + (estimatedTime * perMinuteFare);

    // PROMO CODE HANDLING
    let promoDiscount = 0;
    let promoId = null;
    if (promo_code) {
      const promo = await findPromoCodeByCode(promo_code);

      if (promo && promo.state === 1) {  // state 1 = active
        if (promo.codeType === 1) {  // percentage
          promoDiscount = (totalFare * parseFloat(promo.codeValue)) / 100;
        } else {  // flat amount
          promoDiscount = parseFloat(promo.codeValue);
        }
        promoId = promo.id;
      }
    }

    totalFare = Math.max(0, totalFare - promoDiscount);

    // WALLET PAYMENT HANDLING
    let walletAmount = 0;
    if (wallet_payment && user.walletBalance > 0) {
      walletAmount = Math.min(parseFloat(user.walletBalance), totalFare);
    }

    // CREATE TRIP RECORD
    // NOTE: Schema uses separate lat/lng fields, not combined location arrays
    const [sourceLat, sourceLng] = source_location;
    const [destLat, destLng] = destination_location;
    
    const tripData = {
      userId: user_id,
      serviceTypeId: service_type_id,
      sourceLocationLat: sourceLat,
      sourceLocationLng: sourceLng,
      destinationLocationLat: destLat,
      destinationLocationLng: destLng,
      sourceAddress: source_address || '',
      destinationAddress: destination_address || '',
      totalDistance: estimatedDistance,
      totalTime: estimatedTime,
      totalFare: totalFare,
      promoId: promoId,
      walletPayment: walletAmount,
      // STATUS FLAGS: New trip starts as not accepted, not completed, not cancelled
      isProviderAccepted: 0,
      isTripCompleted: 0,
      isTripCancelled: 0,
      isTripEnd: 0,
      isScheduleTrip: false
    };

    const newTrip = await createTrip(tripData);

    // CREATE TRIP LOCATION RECORD (for real-time tracking)
    // NOTE: tripLocations might use different schema - verify if needed
    // await createTripLocation({
    //   tripId: newTrip.id,
    //   userId: user_id,
    //   ...location fields
    // });

    // Return success response
    res.json({
      success: true,
      message: 'Trip created successfully',
      trip_id: newTrip.id,
      unique_id: newTrip.uniqueId,
      estimated_fare: totalFare,
      estimated_time: estimatedTime,
      estimated_distance: estimatedDistance,
      promo_discount: promoDiscount,
      wallet_amount: walletAmount
    });

  } catch (error) {
    console.error('Create trip error:', error);
    res.json({
      success: false,
      error_code: 999,
      message: 'Server error while creating trip'
    });
  }
};

/**
 * USER GET TRIP STATUS
 * 
 * Get current active or pending trip for user
 * Used by mobile app to check if user has ongoing trip
 */
exports.user_get_trip_status = async (req, res) => {
  try {
    const { user_id } = req.body;

    if (!user_id) {
      return res.json({
        success: false,
        message: 'User ID required'
      });
    }

    // Find active/pending trips for user
    // Active = not completed AND not cancelled
    const activeTrips = await db
      .select()
      .from(trips)
      .where(
        and(
          eq(trips.userId, user_id),
          eq(trips.isTripCompleted, 0),
          eq(trips.isTripCancelled, 0)
        )
      )
      .orderBy(desc(trips.createdAt))
      .limit(1);

    if (activeTrips.length === 0) {
      return res.json({
        success: true,
        has_active_trip: false,
        message: 'No active trip'
      });
    }

    const trip = activeTrips[0];

    // Get provider info if trip is accepted
    let providerInfo = null;
    if (trip.providerId) {
      const providerResult = await db
        .select({
          id: providers.id,
          firstName: providers.firstName,
          lastName: providers.lastName,
          phone: providers.phone,
          rating: providers.rating,
          profilePicture: providers.profilePicture,
          currentLocation: providers.currentLocation
        })
        .from(providers)
        .where(eq(providers.id, trip.providerId))
        .limit(1);

      if (providerResult.length > 0) {
        providerInfo = providerResult[0];
      }
    }

    // Determine human-readable status from flags
    let tripStatus = 'pending';
    if (trip.isProviderAccepted === 1 && trip.isTripEnd === 0) {
      tripStatus = 'accepted';
    } else if (trip.isProviderStatus === 1) {
      tripStatus = 'started';
    }
    
    res.json({
      success: true,
      has_active_trip: true,
      trip: {
        id: trip.id,
        unique_id: trip.uniqueId,
        trip_status: tripStatus,
        is_provider_accepted: trip.isProviderAccepted,
        is_trip_end: trip.isTripEnd,
        source_address: trip.sourceAddress,
        destination_address: trip.destinationAddress,
        total_fare: trip.totalFare,
        created_at: trip.createdAt,
        provider: providerInfo
      }
    });

  } catch (error) {
    console.error('Get trip status error:', error);
    res.json({
      success: false,
      message: 'Server error while fetching trip status'
    });
  }
};

/**
 * USER TRIP DETAIL
 * 
 * Get complete details of a specific trip (for trip history)
 */
exports.user_tripdetail = async (req, res) => {
  try {
    const { trip_id, user_id } = req.body;

    if (!trip_id || !user_id) {
      return res.json({
        success: false,
        message: 'Trip ID and User ID required'
      });
    }

    const trip = await findTripById(trip_id);

    if (!trip) {
      return res.json({
        success: false,
        message: 'Trip not found'
      });
    }

    // SECURITY: Verify trip belongs to user
    if (trip.userId !== user_id) {
      return res.json({
        success: false,
        message: 'Unauthorized access'
      });
    }

    // Get provider details if assigned
    let providerDetails = null;
    if (trip.providerId) {
      const providerResult = await db
        .select({
          id: providers.id,
          firstName: providers.firstName,
          lastName: providers.lastName,
          phone: providers.phone,
          email: providers.email,
          rating: providers.rating,
          profilePicture: providers.profilePicture
        })
        .from(providers)
        .where(eq(providers.id, trip.providerId))
        .limit(1);

      if (providerResult.length > 0) {
        providerDetails = providerResult[0];
      }
    }

    // Get service type details
    const serviceTypeDetails = await findServiceTypeById(trip.serviceTypeId);

    // Determine human-readable status
    let tripStatus = 'pending';
    if (trip.isTripCompleted === 1) tripStatus = 'completed';
    else if (trip.isTripCancelled === 1) tripStatus = 'cancelled';
    else if (trip.isTripEnd === 1) tripStatus = 'ended';
    else if (trip.isProviderStatus === 1) tripStatus = 'started';
    else if (trip.isProviderAccepted === 1) tripStatus = 'accepted';
    
    res.json({
      success: true,
      trip: {
        id: trip.id,
        unique_id: trip.uniqueId,
        trip_status: tripStatus,
        source_address: trip.sourceAddress,
        destination_address: trip.destinationAddress,
        source_location: [trip.sourceLocationLat, trip.sourceLocationLng],
        destination_location: [trip.destinationLocationLat, trip.destinationLocationLng],
        total_fare: trip.totalFare,
        total_distance: trip.totalDistance,
        total_time: trip.totalTime,
        wallet_payment: trip.walletPayment,
        created_at: trip.createdAt,
        completed_at: trip.completeDateInCityTimezone,
        provider: providerDetails,
        service_type: serviceTypeDetails ? {
          id: serviceTypeDetails.id,
          name: serviceTypeDetails.typeName,
          description: serviceTypeDetails.serviceDescription,
          icon: serviceTypeDetails.icon
        } : null
      }
    });

  } catch (error) {
    console.error('Get trip detail error:', error);
    res.json({
      success: false,
      message: 'Server error while fetching trip details'
    });
  }
};

// HELPER FUNCTION: Calculate distance between two coordinates (Haversine formula)
function calculateDistance(coord1, coord2) {
  const [lat1, lon1] = coord1;
  const [lat2, lon2] = coord2;
  
  const R = 6371; // Earth's radius in km
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  
  const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

function toRad(degrees) {
  return degrees * (Math.PI / 180);
}

/**
 * CANCEL TRIP BY USER
 * 
 * User cancels an active trip
 */
exports.cancel_trip_by_user = async (req, res) => {
  try {
    const { trip_id, user_id, cancel_reason } = req.body;

    if (!trip_id || !user_id) {
      return res.json({
        success: false,
        message: 'Trip ID and User ID required'
      });
    }

    const trip = await findTripById(trip_id);

    if (!trip) {
      return res.json({
        success: false,
        message: 'Trip not found'
      });
    }

    // SECURITY: Verify trip belongs to user
    if (trip.userId !== user_id) {
      return res.json({
        success: false,
        message: 'Unauthorized'
      });
    }

    // CHECK: Can only cancel if not completed
    if (trip.isTripCompleted === 1) {
      return res.json({
        success: false,
        message: 'Cannot cancel completed trip'
      });
    }

    // CHECK: Already cancelled
    if (trip.isTripCancelled === 1) {
      return res.json({
        success: false,
        message: 'Trip already cancelled'
      });
    }

    // UPDATE TRIP STATUS
    const updatedTrip = await updateTrip(trip_id, {
      isTripCancelled: 1,
      isTripCancelledByUser: 1,
      cancelReason: cancel_reason || 'User cancelled',
      updatedAt: new Date()
    });

    // TODO: Refund wallet if applicable
    // TODO: Notify provider via Socket.IO

    res.json({
      success: true,
      message: 'Trip cancelled successfully',
      trip_id: trip_id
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
 * ACCEPT TRIP (Provider)
 * 
 * Provider accepts a trip request
 */
exports.accept_trip = async (req, res) => {
  try {
    const { trip_id, provider_id } = req.body;

    if (!trip_id || !provider_id) {
      return res.json({
        success: false,
        message: 'Trip ID and Provider ID required'
      });
    }

    const trip = await findTripById(trip_id);

    if (!trip) {
      return res.json({
        success: false,
        message: 'Trip not found'
      });
    }

    // CHECK: Trip not already accepted
    if (trip.isProviderAccepted === 1) {
      return res.json({
        success: false,
        message: 'Trip already accepted by another provider'
      });
    }

    // CHECK: Trip not cancelled
    if (trip.isTripCancelled === 1) {
      return res.json({
        success: false,
        message: 'Trip has been cancelled'
      });
    }

    const provider = await findProviderById(provider_id);
    if (!provider) {
      return res.json({
        success: false,
        message: 'Provider not found'
      });
    }

    // UPDATE TRIP - Assign to provider
    const updatedTrip = await updateTrip(trip_id, {
      providerId: provider_id,
      isProviderAccepted: 1,
      isProviderStatus: 1,
      updatedAt: new Date()
    });

    // TODO: Notify user via Socket.IO
    // TODO: Update provider status to busy

    res.json({
      success: true,
      message: 'Trip accepted successfully',
      trip: {
        id: updatedTrip.id,
        unique_id: updatedTrip.uniqueId,
        user_id: updatedTrip.userId,
        provider_id: updatedTrip.providerId,
        source_address: updatedTrip.sourceAddress,
        destination_address: updatedTrip.destinationAddress
      }
    });

  } catch (error) {
    console.error('Accept trip error:', error);
    res.json({
      success: false,
      message: 'Server error while accepting trip'
    });
  }
};

/**
 * COMPLETE TRIP (Provider)
 * 
 * Provider marks trip as completed
 */
exports.provider_complete_trip = async (req, res) => {
  try {
    const {
      trip_id,
      provider_id,
      total_distance,
      total_time,
      total_fare
    } = req.body;

    if (!trip_id || !provider_id) {
      return res.json({
        success: false,
        message: 'Trip ID and Provider ID required'
      });
    }

    const trip = await findTripById(trip_id);

    if (!trip) {
      return res.json({
        success: false,
        message: 'Trip not found'
      });
    }

    // SECURITY: Verify trip is assigned to this provider
    if (trip.providerId !== provider_id) {
      return res.json({
        success: false,
        message: 'Unauthorized'
      });
    }

    // CHECK: Not already completed
    if (trip.isTripCompleted === 1) {
      return res.json({
        success: false,
        message: 'Trip already completed'
      });
    }

    // UPDATE TRIP - Mark as completed
    const completedTrip = await updateTrip(trip_id, {
      isTripCompleted: 1,
      isTripEnd: 1,
      totalDistance: total_distance || trip.totalDistance,
      totalTime: total_time || trip.totalTime,
      totalFare: total_fare || trip.totalFare,
      completeDateInCityTimezone: new Date(),
      updatedAt: new Date()
    });

    // TODO: Process payment
    // TODO: Update provider earnings
    // TODO: Update user trip count
    // TODO: Notify user via Socket.IO

    res.json({
      success: true,
      message: 'Trip completed successfully',
      trip: {
        id: completedTrip.id,
        unique_id: completedTrip.uniqueId,
        total_fare: completedTrip.totalFare,
        total_distance: completedTrip.totalDistance,
        total_time: completedTrip.totalTime
      }
    });

  } catch (error) {
    console.error('Complete trip error:', error);
    res.json({
      success: false,
      message: 'Server error while completing trip'
    });
  }
};

/**
 * RATE TRIP (User)
 * 
 * User rates provider after trip completion
 */
exports.rate_trip = async (req, res) => {
  try {
    const { trip_id, user_id, rating, review_comment } = req.body;

    if (!trip_id || !user_id || !rating) {
      return res.json({
        success: false,
        message: 'Trip ID, User ID and rating required'
      });
    }

    const ratingValue = parseFloat(rating);
    if (isNaN(ratingValue) || ratingValue < 1 || ratingValue > 5) {
      return res.json({
        success: false,
        message: 'Rating must be between 1 and 5'
      });
    }

    const trip = await findTripById(trip_id);

    if (!trip) {
      return res.json({
        success: false,
        message: 'Trip not found'
      });
    }

    // SECURITY: Verify trip belongs to user
    if (trip.userId !== user_id) {
      return res.json({
        success: false,
        message: 'Unauthorized'
      });
    }

    // CHECK: Trip must be completed
    if (trip.isTripCompleted !== 1) {
      return res.json({
        success: false,
        message: 'Can only rate completed trips'
      });
    }

    // CHECK: Already rated
    if (trip.isUserRated === 1) {
      return res.json({
        success: false,
        message: 'Trip already rated'
      });
    }

    if (!trip.providerId) {
      return res.json({
        success: false,
        message: 'No provider assigned to this trip'
      });
    }

    // CREATE REVIEW RECORD
    const reviewData = {
      tripId: trip_id,
      userId: user_id,
      providerId: trip.providerId,
      rating: ratingValue,
      reviewComment: review_comment || '',
      reviewFromUser: 1,
      createdAt: new Date()
    };

    const review = await db.insert(reviews).values(reviewData).returning();

    // UPDATE TRIP - Mark as rated
    await updateTrip(trip_id, {
      isUserRated: 1,
      updatedAt: new Date()
    });

    // UPDATE PROVIDER RATING
    // Calculate new average rating for provider
    const providerReviews = await db
      .select()
      .from(reviews)
      .where(eq(reviews.providerId, trip.providerId));

    const totalRating = providerReviews.reduce((sum, r) => sum + parseFloat(r.rating), 0);
    const avgRating = totalRating / providerReviews.length;

    await updateProvider(trip.providerId, {
      rating: avgRating.toFixed(2),
      rateCount: providerReviews.length
    });

    res.json({
      success: true,
      message: 'Trip rated successfully',
      review_id: review[0].id,
      rating: ratingValue
    });

  } catch (error) {
    console.error('Rate trip error:', error);
    res.json({
      success: false,
      message: 'Server error while rating trip'
    });
  }
};
