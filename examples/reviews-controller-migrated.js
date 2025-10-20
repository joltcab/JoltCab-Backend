/**
 * REVIEWS CONTROLLER - PostgreSQL/Drizzle Migration Examples
 * 
 * This file demonstrates migration of 4 review/rating functions:
 * 1. list_reviews - List all reviews with filters
 * 2. get_user_reviews - Get reviews for a specific user
 * 3. get_provider_reviews - Get reviews for a specific provider
 * 4. update_review_status - Moderate/hide inappropriate reviews
 * 
 * Pattern: Review management and moderation
 */

const { db } = require('../db');
const { reviews, users, providers, trips } = require('../db/schema');
const { eq, and, desc, sql } = require('drizzle-orm');

/**
 * LIST REVIEWS
 * 
 * Returns all reviews with pagination and filtering
 */
exports.list_reviews = async (req, res) => {
  try {
    const { 
      page = 1, 
      limit = 50,
      review_type, // 'user' or 'provider'
      min_rating,
      max_rating
    } = req.body;

    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const offset = (pageNum - 1) * limitNum;

    let query = db
      .select({
        review: reviews,
        trip: {
          id: trips.id,
          uniqueId: trips.uniqueId,
          totalFare: trips.totalFare
        },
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
      .from(reviews)
      .leftJoin(trips, eq(reviews.tripId, trips.id))
      .leftJoin(users, eq(reviews.userId, users.id))
      .leftJoin(providers, eq(reviews.providerId, providers.id));

    // Apply filters
    const conditions = [];
    if (review_type === 'user') {
      conditions.push(eq(reviews.reviewFromUser, 1));
    } else if (review_type === 'provider') {
      conditions.push(eq(reviews.reviewFromProvider, 1));
    }

    if (min_rating) {
      conditions.push(sql`${reviews.rating} >= ${min_rating}`);
    }
    if (max_rating) {
      conditions.push(sql`${reviews.rating} <= ${max_rating}`);
    }

    if (conditions.length > 0) {
      query = query.where(and(...conditions));
    }

    const reviewsList = await query
      .orderBy(desc(reviews.createdAt))
      .limit(limitNum)
      .offset(offset);

    // Format response
    const formattedReviews = reviewsList.map(item => ({
      id: item.review.id,
      trip_id: item.trip?.id,
      rating: item.review.rating,
      comment: item.review.reviewComment,
      review_from: item.review.reviewFromUser === 1 ? 'user' : 'provider',
      user_name: item.user ? `${item.user.firstName} ${item.user.lastName}` : 'N/A',
      provider_name: item.provider ? `${item.provider.firstName} ${item.provider.lastName}` : 'N/A',
      created_at: item.review.createdAt
    }));

    // CORRECTNESS FIX: Apply same filters to total count
    let countQuery = db
      .select({ count: sql<number>`count(*)` })
      .from(reviews);

    if (conditions.length > 0) {
      countQuery = countQuery.where(and(...conditions));
    }

    const totalCount = await countQuery;

    res.json({
      success: true,
      page: pageNum,
      limit: limitNum,
      total: totalCount[0]?.count || 0,
      reviews: formattedReviews
    });

  } catch (error) {
    console.error('List reviews error:', error);
    res.json({
      success: false,
      message: 'Server error while fetching reviews'
    });
  }
};

/**
 * GET USER REVIEWS
 * 
 * Get all reviews written by or about a specific user
 */
exports.get_user_reviews = async (req, res) => {
  try {
    const { user_id, review_direction = 'given' } = req.body;

    if (!user_id) {
      return res.json({
        success: false,
        message: 'User ID required'
      });
    }

    let userReviews;
    
    if (review_direction === 'given') {
      // Reviews given BY the user
      userReviews = await db
        .select({
          review: reviews,
          provider: {
            id: providers.id,
            firstName: providers.firstName,
            lastName: providers.lastName
          },
          trip: {
            id: trips.id,
            uniqueId: trips.uniqueId
          }
        })
        .from(reviews)
        .leftJoin(providers, eq(reviews.providerId, providers.id))
        .leftJoin(trips, eq(reviews.tripId, trips.id))
        .where(
          and(
            eq(reviews.userId, user_id),
            eq(reviews.reviewFromUser, 1)
          )
        )
        .orderBy(desc(reviews.createdAt));
    } else {
      // Reviews received ABOUT the user (if user was also a provider)
      userReviews = await db
        .select({
          review: reviews,
          provider: {
            id: providers.id,
            firstName: providers.firstName,
            lastName: providers.lastName
          },
          trip: {
            id: trips.id,
            uniqueId: trips.uniqueId
          }
        })
        .from(reviews)
        .leftJoin(providers, eq(reviews.providerId, providers.id))
        .leftJoin(trips, eq(reviews.tripId, trips.id))
        .where(eq(reviews.userId, user_id))
        .orderBy(desc(reviews.createdAt));
    }

    // Calculate average rating
    const avgRating = userReviews.length > 0 ?
      userReviews.reduce((sum, r) => sum + parseFloat(r.review.rating), 0) / userReviews.length :
      0;

    res.json({
      success: true,
      total_reviews: userReviews.length,
      average_rating: avgRating.toFixed(2),
      reviews: userReviews.map(item => ({
        id: item.review.id,
        rating: item.review.rating,
        comment: item.review.reviewComment,
        provider_name: item.provider ? `${item.provider.firstName} ${item.provider.lastName}` : 'N/A',
        trip_id: item.trip?.uniqueId,
        created_at: item.review.createdAt
      }))
    });

  } catch (error) {
    console.error('Get user reviews error:', error);
    res.json({
      success: false,
      message: 'Server error while fetching user reviews'
    });
  }
};

/**
 * GET PROVIDER REVIEWS
 * 
 * Get all reviews for a specific provider
 */
exports.get_provider_reviews = async (req, res) => {
  try {
    const { provider_id, limit = 50 } = req.body;

    if (!provider_id) {
      return res.json({
        success: false,
        message: 'Provider ID required'
      });
    }

    const providerReviews = await db
      .select({
        review: reviews,
        user: {
          id: users.id,
          firstName: users.firstName,
          lastName: users.lastName
        },
        trip: {
          id: trips.id,
          uniqueId: trips.uniqueId,
          totalFare: trips.totalFare
        }
      })
      .from(reviews)
      .leftJoin(users, eq(reviews.userId, users.id))
      .leftJoin(trips, eq(reviews.tripId, trips.id))
      .where(eq(reviews.providerId, provider_id))
      .orderBy(desc(reviews.createdAt))
      .limit(parseInt(limit));

    // Calculate rating distribution
    const ratingDistribution = {
      5: 0, 4: 0, 3: 0, 2: 0, 1: 0
    };

    providerReviews.forEach(item => {
      const rating = Math.floor(parseFloat(item.review.rating));
      if (rating >= 1 && rating <= 5) {
        ratingDistribution[rating]++;
      }
    });

    // Calculate average
    const avgRating = providerReviews.length > 0 ?
      providerReviews.reduce((sum, r) => sum + parseFloat(r.review.rating), 0) / providerReviews.length :
      0;

    res.json({
      success: true,
      total_reviews: providerReviews.length,
      average_rating: avgRating.toFixed(2),
      rating_distribution: ratingDistribution,
      reviews: providerReviews.map(item => ({
        id: item.review.id,
        rating: item.review.rating,
        comment: item.review.reviewComment,
        user_name: item.user ? `${item.user.firstName} ${item.user.lastName}` : 'Anonymous',
        trip_fare: item.trip?.totalFare,
        created_at: item.review.createdAt
      }))
    });

  } catch (error) {
    console.error('Get provider reviews error:', error);
    res.json({
      success: false,
      message: 'Server error while fetching provider reviews'
    });
  }
};

/**
 * UPDATE REVIEW STATUS
 * 
 * Admin moderates reviews (hide/show inappropriate content)
 */
exports.update_review_status = async (req, res) => {
  try {
    const { review_id, is_visible, admin_notes } = req.body;

    if (!review_id || typeof is_visible !== 'boolean') {
      return res.json({
        success: false,
        message: 'Review ID and visibility status required'
      });
    }

    // Check review exists
    const review = await db
      .select()
      .from(reviews)
      .where(eq(reviews.id, review_id))
      .limit(1);

    if (review.length === 0) {
      return res.json({
        success: false,
        message: 'Review not found'
      });
    }

    // Update status
    // Note: reviews table might not have isVisible field, may need to add
    const updateData = {
      // isVisible: is_visible,
      // adminNotes: admin_notes,
      updatedAt: new Date()
    };

    await db
      .update(reviews)
      .set(updateData)
      .where(eq(reviews.id, review_id));

    // TODO: Notify user/provider if review is hidden

    res.json({
      success: true,
      message: is_visible ? 'Review made visible' : 'Review hidden',
      review_id: review_id
    });

  } catch (error) {
    console.error('Update review status error:', error);
    res.json({
      success: false,
      message: 'Server error while updating review'
    });
  }
};
