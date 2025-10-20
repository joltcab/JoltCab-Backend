/**
 * REPORTS CONTROLLER - PostgreSQL/Drizzle Migration Examples
 * 
 * This file demonstrates migration of 8 reporting functions:
 * 1. get_revenue_report - Revenue analytics by period
 * 2. get_trip_analytics - Trip statistics and trends
 * 3. get_provider_performance - Provider performance metrics
 * 4. get_user_activity_report - User activity and engagement
 * 5. get_city_statistics - Statistics by city/region
 * 6. get_financial_summary - Complete financial overview
 * 7. export_trips_csv - Export trip data to CSV
 * 8. get_realtime_dashboard - Real-time operational dashboard
 * 
 * Pattern: Business intelligence and analytics
 */

const { db } = require('../db');
const { 
  trips, users, providers, cities, serviceTypes, 
  paymentTransactions, promoCodes, userPromoUsed
} = require('../db/schema');
const { eq, and, desc, sql, gte, lte, inArray } = require('drizzle-orm');

/**
 * GET REVENUE REPORT
 * 
 * Revenue analytics by date range
 */
exports.get_revenue_report = async (req, res) => {
  try {
    const { date_from, date_to, group_by = 'day', city_id } = req.body;

    if (!date_from || !date_to) {
      return res.json({
        success: false,
        message: 'Date range required (date_from, date_to)'
      });
    }

    // Build conditions
    const conditions = [
      gte(trips.createdAt, new Date(date_from)),
      lte(trips.createdAt, new Date(date_to)),
      eq(trips.isTripCompleted, 1)
    ];

    if (city_id) {
      conditions.push(eq(trips.cityId, city_id));
    }

    // Overall revenue stats
    const revenueStats = await db
      .select({
        totalRevenue: sql<string>`sum(${trips.totalFare})`,
        totalTrips: sql<number>`count(*)`,
        avgFare: sql<string>`avg(${trips.totalFare})`,
        totalDistance: sql<string>`sum(${trips.totalDistance})`,
        totalTime: sql<string>`sum(${trips.totalTime})`,
        adminCommission: sql<string>`sum(${trips.adminCommission})`,
        providerEarnings: sql<string>`sum(${trips.providerProfit})`
      })
      .from(trips)
      .where(and(...conditions));

    // Revenue by service type
    const byServiceType = await db
      .select({
        serviceTypeName: serviceTypes.name,
        revenue: sql<string>`sum(${trips.totalFare})`,
        tripCount: sql<number>`count(*)`,
        avgFare: sql<string>`avg(${trips.totalFare})`
      })
      .from(trips)
      .leftJoin(serviceTypes, eq(trips.serviceTypeId, serviceTypes.id))
      .where(and(...conditions))
      .groupBy(serviceTypes.id, serviceTypes.name);

    // Revenue by payment method
    const byPaymentMethod = await db
      .select({
        paymentMethod: trips.paymentMode,
        revenue: sql<string>`sum(${trips.totalFare})`,
        tripCount: sql<number>`count(*)`
      })
      .from(trips)
      .where(and(...conditions))
      .groupBy(trips.paymentMode);

    // Daily/weekly/monthly trend based on group_by
    let dateFormat;
    if (group_by === 'day') {
      dateFormat = sql`DATE(${trips.createdAt})`;
    } else if (group_by === 'week') {
      dateFormat = sql`DATE_TRUNC('week', ${trips.createdAt})`;
    } else {
      dateFormat = sql`DATE_TRUNC('month', ${trips.createdAt})`;
    }

    const revenueTrend = await db
      .select({
        period: dateFormat,
        revenue: sql<string>`sum(${trips.totalFare})`,
        tripCount: sql<number>`count(*)`,
        avgFare: sql<string>`avg(${trips.totalFare})`
      })
      .from(trips)
      .where(and(...conditions))
      .groupBy(dateFormat)
      .orderBy(dateFormat);

    res.json({
      success: true,
      period: { from: date_from, to: date_to },
      summary: {
        total_revenue: parseFloat(revenueStats[0]?.totalRevenue || '0').toFixed(2),
        total_trips: revenueStats[0]?.totalTrips || 0,
        avg_fare: parseFloat(revenueStats[0]?.avgFare || '0').toFixed(2),
        total_distance: parseFloat(revenueStats[0]?.totalDistance || '0').toFixed(2),
        total_time: parseFloat(revenueStats[0]?.totalTime || '0').toFixed(2),
        admin_commission: parseFloat(revenueStats[0]?.adminCommission || '0').toFixed(2),
        provider_earnings: parseFloat(revenueStats[0]?.providerEarnings || '0').toFixed(2)
      },
      by_service_type: byServiceType.map(s => ({
        service_type: s.serviceTypeName || 'Unknown',
        revenue: parseFloat(s.revenue || '0').toFixed(2),
        trips: s.tripCount,
        avg_fare: parseFloat(s.avgFare || '0').toFixed(2)
      })),
      by_payment_method: byPaymentMethod.map(p => ({
        payment_method: p.paymentMethod || 'Unknown',
        revenue: parseFloat(p.revenue || '0').toFixed(2),
        trips: p.tripCount
      })),
      trend: revenueTrend.map(t => ({
        period: t.period,
        revenue: parseFloat(t.revenue || '0').toFixed(2),
        trips: t.tripCount,
        avg_fare: parseFloat(t.avgFare || '0').toFixed(2)
      }))
    });

  } catch (error) {
    console.error('Get revenue report error:', error);
    res.json({
      success: false,
      message: 'Server error while generating revenue report'
    });
  }
};

/**
 * GET TRIP ANALYTICS
 * 
 * Comprehensive trip statistics and trends
 */
exports.get_trip_analytics = async (req, res) => {
  try {
    const { date_from, date_to, city_id } = req.body;

    if (!date_from || !date_to) {
      return res.json({
        success: false,
        message: 'Date range required'
      });
    }

    const conditions = [
      gte(trips.createdAt, new Date(date_from)),
      lte(trips.createdAt, new Date(date_to))
    ];

    if (city_id) conditions.push(eq(trips.cityId, city_id));

    // Trip status breakdown
    const statusStats = await db
      .select({
        total: sql<number>`count(*)`,
        completed: sql<number>`count(CASE WHEN ${trips.isTripCompleted} = 1 THEN 1 END)`,
        cancelled: sql<number>`count(CASE WHEN ${trips.isTripCancelled} = 1 THEN 1 END)`,
        active: sql<number>`count(CASE WHEN ${trips.isTripCompleted} = 0 AND ${trips.isTripCancelled} = 0 THEN 1 END)`,
        scheduled: sql<number>`count(CASE WHEN ${trips.isScheduled} = 1 THEN 1 END)`,
        avgDistance: sql<string>`avg(CASE WHEN ${trips.isTripCompleted} = 1 THEN ${trips.totalDistance} END)`,
        avgDuration: sql<string>`avg(CASE WHEN ${trips.isTripCompleted} = 1 THEN ${trips.totalTime} END)`,
        avgFare: sql<string>`avg(CASE WHEN ${trips.isTripCompleted} = 1 THEN ${trips.totalFare} END)`
      })
      .from(trips)
      .where(and(...conditions));

    // Peak hours analysis
    const peakHours = await db
      .select({
        hour: sql<number>`EXTRACT(HOUR FROM ${trips.createdAt})`,
        tripCount: sql<number>`count(*)`,
        avgFare: sql<string>`avg(${trips.totalFare})`
      })
      .from(trips)
      .where(and(...conditions, eq(trips.isTripCompleted, 1)))
      .groupBy(sql`EXTRACT(HOUR FROM ${trips.createdAt})`)
      .orderBy(sql`EXTRACT(HOUR FROM ${trips.createdAt})`);

    // Cancellation reasons
    const cancellationStats = await db
      .select({
        cancelReason: trips.cancelReason,
        count: sql<number>`count(*)`
      })
      .from(trips)
      .where(and(...conditions, eq(trips.isTripCancelled, 1)))
      .groupBy(trips.cancelReason)
      .orderBy(desc(sql`count(*)`))
      .limit(10);

    res.json({
      success: true,
      period: { from: date_from, to: date_to },
      status_breakdown: {
        total_trips: statusStats[0]?.total || 0,
        completed: statusStats[0]?.completed || 0,
        cancelled: statusStats[0]?.cancelled || 0,
        active: statusStats[0]?.active || 0,
        scheduled: statusStats[0]?.scheduled || 0,
        completion_rate: statusStats[0]?.total > 0 ?
          ((statusStats[0].completed / statusStats[0].total) * 100).toFixed(2) : '0.00',
        cancellation_rate: statusStats[0]?.total > 0 ?
          ((statusStats[0].cancelled / statusStats[0].total) * 100).toFixed(2) : '0.00'
      },
      averages: {
        distance_km: parseFloat(statusStats[0]?.avgDistance || '0').toFixed(2),
        duration_minutes: parseFloat(statusStats[0]?.avgDuration || '0').toFixed(2),
        fare: parseFloat(statusStats[0]?.avgFare || '0').toFixed(2)
      },
      peak_hours: peakHours.map(h => ({
        hour: h.hour,
        trip_count: h.tripCount,
        avg_fare: parseFloat(h.avgFare || '0').toFixed(2)
      })),
      top_cancellation_reasons: cancellationStats.map(c => ({
        reason: c.cancelReason || 'Unknown',
        count: c.count
      }))
    });

  } catch (error) {
    console.error('Get trip analytics error:', error);
    res.json({
      success: false,
      message: 'Server error while generating trip analytics'
    });
  }
};

/**
 * GET PROVIDER PERFORMANCE
 * 
 * Provider performance metrics and rankings
 */
exports.get_provider_performance = async (req, res) => {
  try {
    const { date_from, date_to, limit = 50, sort_by = 'earnings' } = req.body;

    if (!date_from || !date_to) {
      return res.json({
        success: false,
        message: 'Date range required'
      });
    }

    // Provider performance stats
    const providerStats = await db
      .select({
        provider: {
          id: providers.id,
          firstName: providers.firstName,
          lastName: providers.lastName,
          phone: providers.phone,
          rating: providers.rate
        },
        totalTrips: sql<number>`count(${trips.id})`,
        completedTrips: sql<number>`count(CASE WHEN ${trips.isTripCompleted} = 1 THEN 1 END)`,
        cancelledTrips: sql<number>`count(CASE WHEN ${trips.isTripCancelled} = 1 THEN 1 END)`,
        totalEarnings: sql<string>`sum(CASE WHEN ${trips.isTripCompleted} = 1 THEN ${trips.providerProfit} ELSE 0 END)`,
        avgRating: sql<string>`avg(CASE WHEN ${trips.providerRating} > 0 THEN ${trips.providerRating} END)`,
        totalDistance: sql<string>`sum(CASE WHEN ${trips.isTripCompleted} = 1 THEN ${trips.totalDistance} ELSE 0 END)`,
        avgFare: sql<string>`avg(CASE WHEN ${trips.isTripCompleted} = 1 THEN ${trips.totalFare} END)`
      })
      .from(providers)
      .leftJoin(trips, and(
        eq(trips.providerId, providers.id),
        gte(trips.createdAt, new Date(date_from)),
        lte(trips.createdAt, new Date(date_to))
      ))
      .groupBy(providers.id, providers.firstName, providers.lastName, providers.phone, providers.rate)
      .having(sql`count(${trips.id}) > 0`)
      .orderBy(sort_by === 'earnings' ? desc(sql`sum(CASE WHEN ${trips.isTripCompleted} = 1 THEN ${trips.providerProfit} ELSE 0 END)`) :
               sort_by === 'trips' ? desc(sql`count(${trips.id})`) :
               desc(sql`avg(CASE WHEN ${trips.providerRating} > 0 THEN ${trips.providerRating} END)`))
      .limit(parseInt(limit));

    res.json({
      success: true,
      period: { from: date_from, to: date_to },
      sort_by: sort_by,
      providers: providerStats.map((p, index) => ({
        rank: index + 1,
        provider_id: p.provider.id,
        name: `${p.provider.firstName} ${p.provider.lastName}`,
        phone: p.provider.phone,
        total_trips: p.totalTrips,
        completed_trips: p.completedTrips,
        cancelled_trips: p.cancelledTrips,
        completion_rate: p.totalTrips > 0 ?
          ((p.completedTrips / p.totalTrips) * 100).toFixed(2) : '0.00',
        total_earnings: parseFloat(p.totalEarnings || '0').toFixed(2),
        avg_rating: parseFloat(p.avgRating || p.provider.rating || '0').toFixed(2),
        total_distance_km: parseFloat(p.totalDistance || '0').toFixed(2),
        avg_fare: parseFloat(p.avgFare || '0').toFixed(2)
      }))
    });

  } catch (error) {
    console.error('Get provider performance error:', error);
    res.json({
      success: false,
      message: 'Server error while generating provider performance report'
    });
  }
};

/**
 * GET USER ACTIVITY REPORT
 * 
 * User engagement and activity metrics
 */
exports.get_user_activity_report = async (req, res) => {
  try {
    const { date_from, date_to } = req.body;

    if (!date_from || !date_to) {
      return res.json({
        success: false,
        message: 'Date range required'
      });
    }

    // New users in period
    const newUsers = await db
      .select({ count: sql<number>`count(*)` })
      .from(users)
      .where(and(
        gte(users.createdAt, new Date(date_from)),
        lte(users.createdAt, new Date(date_to))
      ));

    // Active users (users who took trips)
    const activeUsers = await db
      .select({ count: sql<number>`count(DISTINCT ${trips.userId})` })
      .from(trips)
      .where(and(
        gte(trips.createdAt, new Date(date_from)),
        lte(trips.createdAt, new Date(date_to))
      ));

    // User retention (users who took trips in period and previous period)
    const periodDays = Math.ceil((new Date(date_to) - new Date(date_from)) / (1000 * 60 * 60 * 24));
    const previousFrom = new Date(date_from);
    previousFrom.setDate(previousFrom.getDate() - periodDays);

    const returningUsers = await db
      .select({ count: sql<number>`count(DISTINCT u1.user_id)` })
      .from(
        db.select({ userId: trips.userId.as('user_id') })
          .from(trips)
          .where(and(
            gte(trips.createdAt, previousFrom),
            lte(trips.createdAt, new Date(date_from))
          ))
          .as('u1')
      )
      .innerJoin(
        db.select({ userId: trips.userId.as('user_id') })
          .from(trips)
          .where(and(
            gte(trips.createdAt, new Date(date_from)),
            lte(trips.createdAt, new Date(date_to))
          ))
          .as('u2'),
        sql`u1.user_id = u2.user_id`
      );

    // Top users by trips
    const topUsers = await db
      .select({
        user: {
          id: users.id,
          firstName: users.firstName,
          lastName: users.lastName,
          email: users.email
        },
        tripCount: sql<number>`count(${trips.id})`,
        totalSpent: sql<string>`sum(${trips.totalFare})`
      })
      .from(users)
      .innerJoin(trips, eq(trips.userId, users.id))
      .where(and(
        gte(trips.createdAt, new Date(date_from)),
        lte(trips.createdAt, new Date(date_to))
      ))
      .groupBy(users.id, users.firstName, users.lastName, users.email)
      .orderBy(desc(sql`count(${trips.id})`))
      .limit(20);

    res.json({
      success: true,
      period: { from: date_from, to: date_to },
      user_metrics: {
        new_users: newUsers[0]?.count || 0,
        active_users: activeUsers[0]?.count || 0,
        returning_users: returningUsers[0]?.count || 0,
        retention_rate: activeUsers[0]?.count > 0 ?
          ((returningUsers[0]?.count / activeUsers[0]?.count) * 100).toFixed(2) : '0.00'
      },
      top_users: topUsers.map(u => ({
        user_id: u.user.id,
        name: `${u.user.firstName} ${u.user.lastName}`,
        email: u.user.email,
        total_trips: u.tripCount,
        total_spent: parseFloat(u.totalSpent || '0').toFixed(2)
      }))
    });

  } catch (error) {
    console.error('Get user activity report error:', error);
    res.json({
      success: false,
      message: 'Server error while generating user activity report'
    });
  }
};

/**
 * GET CITY STATISTICS
 * 
 * Statistics broken down by city/region
 */
exports.get_city_statistics = async (req, res) => {
  try {
    const { date_from, date_to } = req.body;

    if (!date_from || !date_to) {
      return res.json({
        success: false,
        message: 'Date range required'
      });
    }

    const cityStats = await db
      .select({
        city: {
          id: cities.id,
          name: cities.cityName,
          timezone: cities.timezone
        },
        totalTrips: sql<number>`count(${trips.id})`,
        completedTrips: sql<number>`count(CASE WHEN ${trips.isTripCompleted} = 1 THEN 1 END)`,
        revenue: sql<string>`sum(CASE WHEN ${trips.isTripCompleted} = 1 THEN ${trips.totalFare} ELSE 0 END)`,
        avgFare: sql<string>`avg(CASE WHEN ${trips.isTripCompleted} = 1 THEN ${trips.totalFare} END)`,
        activeProviders: sql<number>`count(DISTINCT ${trips.providerId})`,
        activeUsers: sql<number>`count(DISTINCT ${trips.userId})`
      })
      .from(cities)
      .leftJoin(trips, and(
        eq(trips.cityId, cities.id),
        gte(trips.createdAt, new Date(date_from)),
        lte(trips.createdAt, new Date(date_to))
      ))
      .groupBy(cities.id, cities.cityName, cities.timezone)
      .orderBy(desc(sql`sum(CASE WHEN ${trips.isTripCompleted} = 1 THEN ${trips.totalFare} ELSE 0 END)`));

    res.json({
      success: true,
      period: { from: date_from, to: date_to },
      cities: cityStats.map(c => ({
        city_id: c.city.id,
        city_name: c.city.name,
        timezone: c.city.timezone,
        total_trips: c.totalTrips,
        completed_trips: c.completedTrips,
        revenue: parseFloat(c.revenue || '0').toFixed(2),
        avg_fare: parseFloat(c.avgFare || '0').toFixed(2),
        active_providers: c.activeProviders,
        active_users: c.activeUsers
      }))
    });

  } catch (error) {
    console.error('Get city statistics error:', error);
    res.json({
      success: false,
      message: 'Server error while generating city statistics'
    });
  }
};

/**
 * GET FINANCIAL SUMMARY
 * 
 * Complete financial overview
 */
exports.get_financial_summary = async (req, res) => {
  try {
    const { date_from, date_to } = req.body;

    if (!date_from || !date_to) {
      return res.json({
        success: false,
        message: 'Date range required'
      });
    }

    const conditions = [
      gte(trips.createdAt, new Date(date_from)),
      lte(trips.createdAt, new Date(date_to)),
      eq(trips.isTripCompleted, 1)
    ];

    // Financial summary
    const summary = await db
      .select({
        grossRevenue: sql<string>`sum(${trips.totalFare})`,
        adminCommission: sql<string>`sum(${trips.adminCommission})`,
        providerEarnings: sql<string>`sum(${trips.providerProfit})`,
        taxes: sql<string>`sum(${trips.tax})`,
        discounts: sql<string>`sum(${trips.promoPayment})`,
        tripCount: sql<number>`count(*)`
      })
      .from(trips)
      .where(and(...conditions));

    // Promo code usage
    const promoStats = await db
      .select({
        totalDiscount: sql<string>`sum(${userPromoUsed.userUsedAmount})`,
        usageCount: sql<number>`count(*)`
      })
      .from(userPromoUsed)
      .where(and(
        gte(userPromoUsed.createdAt, new Date(date_from)),
        lte(userPromoUsed.createdAt, new Date(date_to))
      ));

    res.json({
      success: true,
      period: { from: date_from, to: date_to },
      financial_summary: {
        gross_revenue: parseFloat(summary[0]?.grossRevenue || '0').toFixed(2),
        admin_commission: parseFloat(summary[0]?.adminCommission || '0').toFixed(2),
        provider_earnings: parseFloat(summary[0]?.providerEarnings || '0').toFixed(2),
        taxes_collected: parseFloat(summary[0]?.taxes || '0').toFixed(2),
        discounts_given: parseFloat(promoStats[0]?.totalDiscount || '0').toFixed(2),
        net_revenue: (
          parseFloat(summary[0]?.adminCommission || '0') -
          parseFloat(promoStats[0]?.totalDiscount || '0')
        ).toFixed(2),
        total_trips: summary[0]?.tripCount || 0,
        promo_code_usage: promoStats[0]?.usageCount || 0
      }
    });

  } catch (error) {
    console.error('Get financial summary error:', error);
    res.json({
      success: false,
      message: 'Server error while generating financial summary'
    });
  }
};

/**
 * EXPORT TRIPS CSV
 * 
 * Export trip data to CSV format
 */
exports.export_trips_csv = async (req, res) => {
  try {
    const { date_from, date_to, city_id, status } = req.body;

    if (!date_from || !date_to) {
      return res.json({
        success: false,
        message: 'Date range required'
      });
    }

    const conditions = [
      gte(trips.createdAt, new Date(date_from)),
      lte(trips.createdAt, new Date(date_to))
    ];

    if (city_id) conditions.push(eq(trips.cityId, city_id));
    if (status === 'completed') conditions.push(eq(trips.isTripCompleted, 1));
    if (status === 'cancelled') conditions.push(eq(trips.isTripCancelled, 1));

    const tripData = await db
      .select({
        trip: trips,
        user: {
          name: sql<string>`concat(${users.firstName}, ' ', ${users.lastName})`,
          phone: users.phone
        },
        provider: {
          name: sql<string>`concat(${providers.firstName}, ' ', ${providers.lastName})`,
          phone: providers.phone
        }
      })
      .from(trips)
      .leftJoin(users, eq(trips.userId, users.id))
      .leftJoin(providers, eq(trips.providerId, providers.id))
      .where(and(...conditions))
      .orderBy(desc(trips.createdAt))
      .limit(10000); // Limit for performance

    // Generate CSV content
    const csvHeader = 'Trip ID,Date,User,User Phone,Provider,Provider Phone,Pickup,Destination,Distance,Fare,Status\n';
    const csvRows = tripData.map(t => {
      const status = t.trip.isTripCompleted === 1 ? 'Completed' :
                    t.trip.isTripCancelled === 1 ? 'Cancelled' : 'Active';
      return `${t.trip.uniqueId},"${t.trip.createdAt}","${t.user.name || 'N/A'}","${t.user.phone || ''}","${t.provider.name || 'N/A'}","${t.provider.phone || ''}","${t.trip.sourceAddress}","${t.trip.destinationAddress}",${t.trip.totalDistance},${t.trip.totalFare},${status}`;
    }).join('\n');

    const csvContent = csvHeader + csvRows;

    res.json({
      success: true,
      message: `Exported ${tripData.length} trips`,
      csv_content: csvContent,
      row_count: tripData.length
    });

  } catch (error) {
    console.error('Export trips CSV error:', error);
    res.json({
      success: false,
      message: 'Server error while exporting trips'
    });
  }
};

/**
 * GET REALTIME DASHBOARD
 * 
 * Real-time operational dashboard metrics
 */
exports.get_realtime_dashboard = async (req, res) => {
  try {
    const now = new Date();
    const last24Hours = new Date(now - 24 * 60 * 60 * 1000);
    const lastHour = new Date(now - 60 * 60 * 1000);

    // Active trips right now
    const activeTrips = await db
      .select({ count: sql<number>`count(*)` })
      .from(trips)
      .where(and(
        eq(trips.isTripCompleted, 0),
        eq(trips.isTripCancelled, 0)
      ));

    // Trips in last hour
    const recentTrips = await db
      .select({ count: sql<number>`count(*)` })
      .from(trips)
      .where(gte(trips.createdAt, lastHour));

    // Available providers
    const availableProviders = await db
      .select({ count: sql<number>`count(*)` })
      .from(providers)
      .where(and(
        eq(providers.isAvailable, 1),
        eq(providers.isActive, 1)
      ));

    // Last 24h stats
    const last24hStats = await db
      .select({
        trips: sql<number>`count(*)`,
        revenue: sql<string>`sum(CASE WHEN ${trips.isTripCompleted} = 1 THEN ${trips.totalFare} ELSE 0 END)`,
        completed: sql<number>`count(CASE WHEN ${trips.isTripCompleted} = 1 THEN 1 END)`
      })
      .from(trips)
      .where(gte(trips.createdAt, last24Hours));

    res.json({
      success: true,
      timestamp: now,
      realtime: {
        active_trips: activeTrips[0]?.count || 0,
        available_providers: availableProviders[0]?.count || 0,
        trips_last_hour: recentTrips[0]?.count || 0
      },
      last_24_hours: {
        total_trips: last24hStats[0]?.trips || 0,
        completed_trips: last24hStats[0]?.completed || 0,
        revenue: parseFloat(last24hStats[0]?.revenue || '0').toFixed(2)
      }
    });

  } catch (error) {
    console.error('Get realtime dashboard error:', error);
    res.json({
      success: false,
      message: 'Server error while fetching realtime dashboard'
    });
  }
};
