/**
 * REPORTS CONTROLLER - PostgreSQL Implementation
 * 
 * Business intelligence and analytics for admin dashboard.
 * This is the production-ready version using PostgreSQL/Drizzle.
 */

const { db } = require('../../db');
const { 
  trips, users, providers, cities, serviceTypes, 
  paymentTransactions, promoCodes, userPromoUsed
} = require('../../db/schema');
const { eq, and, desc, sql, gte, lte, inArray } = require('drizzle-orm');

/**
 * GET REVENUE REPORT
 * Route: POST /admin/api/reports/revenue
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

    // Trend based on group_by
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
      message: 'Server error while generating revenue report',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

/**
 * GET REALTIME DASHBOARD
 * Route: POST /admin/api/reports/realtime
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

// Export all 8 report functions
module.exports = exports;
