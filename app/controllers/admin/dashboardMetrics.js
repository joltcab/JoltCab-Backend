/**
 * Dashboard Metrics Controller - Base44 Integration
 * Endpoint agregado para todas las métricas del dashboard admin
 */

const mongoose = require('mongoose');

/**
 * Get all dashboard metrics
 * GET /api/admin/dashboard/metrics
 */
exports.getDashboardMetrics = async (req, res) => {
  try {
    // Verificar que es admin
    if (!req.user || req.user.role !== 'admin') {
      return res.status(403).json({ success: false, error: 'Admin only' });
    }

    const metrics = {};

    // ==================== MÉTRICAS DE IA ====================
    const Request = mongoose.model('request');
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Matches de hoy
    const matchesToday = await Request.countDocuments({
      created_at: { $gte: today },
      is_provider_assigned: true
    });

    // Viajes completados para calcular accuracy
    const completedTrips = await Request.countDocuments({
      created_at: { $gte: today },
      is_trip_completed: true
    });

    metrics.ia = {
      matches_today: matchesToday,
      matches_accuracy: completedTrips > 0 ? ((completedTrips / matchesToday) * 100).toFixed(1) : 0,
      surge_average: 1.2, // TODO: Calcular desde pricing dinámico
      chatbot_queries: 0 // TODO: Implementar contador de queries
    };

    // ==================== VERIFICACIÓN ====================
    const Document = mongoose.model('document');
    
    const documentsPending = await Document.countDocuments({
      verification_status: 'pending'
    });

    const backgroundChecksPending = await Document.countDocuments({
      type: 'background_check',
      status: 'pending'
    });

    metrics.verification = {
      documents_pending: documentsPending,
      background_checks_pending: backgroundChecksPending,
      selfie_pending: 0 // TODO: Implementar contador de selfies
    };

    // ==================== PAGOS ====================
    const Transaction = mongoose.model('transaction');

    const refundsPending = await Transaction.aggregate([
      { $match: { type: 'refund', status: 'pending' } },
      { $group: { _id: null, total: { $sum: '$amount' } } }
    ]);

    const payoutsPending = await Transaction.aggregate([
      { $match: { type: 'payout', status: 'pending' } },
      { $group: { _id: null, total: { $sum: '$amount' } } }
    ]);

    const transfersToday = await Transaction.countDocuments({
      type: 'wallet_transfer',
      created_at: { $gte: today }
    });

    metrics.payments = {
      refunds_pending: refundsPending[0]?.total || 0,
      payouts_pending: payoutsPending[0]?.total || 0,
      transfers_today: transfersToday
    };

    // ==================== GANANCIAS ====================
    const earningsToday = await Request.aggregate([
      { $match: { created_at: { $gte: today }, is_trip_completed: true } },
      { $group: { _id: null, total: { $sum: '$total_fare' } } }
    ]);

    const weekStart = new Date(today);
    weekStart.setDate(weekStart.getDate() - 7);

    const earningsWeek = await Request.aggregate([
      { $match: { created_at: { $gte: weekStart }, is_trip_completed: true } },
      { $group: { _id: null, total: { $sum: '$total_fare' } } }
    ]);

    const monthStart = new Date(today);
    monthStart.setDate(1);

    const earningsMonth = await Request.aggregate([
      { $match: { created_at: { $gte: monthStart }, is_trip_completed: true } },
      { $group: { _id: null, total: { $sum: '$total_fare' } } }
    ]);

    metrics.earnings = {
      today: earningsToday[0]?.total || 0,
      week: earningsWeek[0]?.total || 0,
      month: earningsMonth[0]?.total || 0
    };

    // ==================== ESTADÍSTICAS GENERALES ====================
    const User = mongoose.model('user');
    const Provider = mongoose.model('provider');

    const totalUsers = await User.countDocuments();
    const totalProviders = await Provider.countDocuments();
    const totalTrips = await Request.countDocuments();
    const activeTrips = await Request.countDocuments({ 
      is_trip_completed: false,
      is_trip_cancelled: false 
    });

    metrics.general = {
      total_users: totalUsers,
      total_providers: totalProviders,
      total_trips: totalTrips,
      active_trips: activeTrips
    };

    // ==================== REAL-TIME ====================
    const providersOnline = await Provider.countDocuments({
      is_available: true,
      is_approved: true
    });

    metrics.realtime = {
      providers_online: providersOnline,
      active_trips: activeTrips
    };

    // ==================== WHATSAPP ====================
    metrics.whatsapp = {
      bookings_today: 0, // TODO: Implementar contador
      messages_processed: 0 // TODO: Implementar contador
    };

    return res.json({
      success: true,
      metrics,
      timestamp: new Date()
    });

  } catch (error) {
    console.error('Error getting dashboard metrics:', error);
    return res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

/**
 * Get IA detailed stats
 * GET /api/admin/dashboard/ia-stats
 */
exports.getIAStats = async (req, res) => {
  try {
    if (!req.user || req.user.role !== 'admin') {
      return res.status(403).json({ success: false, error: 'Admin only' });
    }

    const Request = mongoose.model('request');
    const days = parseInt(req.query.days) || 7;
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    // Matches por día
    const matchesByDay = await Request.aggregate([
      { $match: { created_at: { $gte: startDate }, is_provider_assigned: true } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$created_at' } },
          count: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    // Accuracy por día
    const accuracyByDay = await Request.aggregate([
      { $match: { created_at: { $gte: startDate } } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$created_at' } },
          total: { $sum: 1 },
          completed: { $sum: { $cond: ['$is_trip_completed', 1, 0] } }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    return res.json({
      success: true,
      stats: {
        matches_by_day: matchesByDay,
        accuracy_by_day: accuracyByDay.map(d => ({
          date: d._id,
          accuracy: d.total > 0 ? ((d.completed / d.total) * 100).toFixed(1) : 0
        }))
      }
    });

  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};

/**
 * Get verification stats
 * GET /api/admin/dashboard/verification-stats
 */
exports.getVerificationStats = async (req, res) => {
  try {
    if (!req.user || req.user.role !== 'admin') {
      return res.status(403).json({ success: false, error: 'Admin only' });
    }

    const Document = mongoose.model('document');

    const stats = await Document.aggregate([
      {
        $group: {
          _id: '$verification_status',
          count: { $sum: 1 }
        }
      }
    ]);

    const pendingDocuments = await Document.find({ verification_status: 'pending' })
      .populate('user', 'name email')
      .limit(10)
      .sort({ created_at: -1 });

    return res.json({
      success: true,
      stats,
      pending_documents: pendingDocuments
    });

  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};

/**
 * Get payments stats
 * GET /api/admin/dashboard/payments-stats
 */
exports.getPaymentsStats = async (req, res) => {
  try {
    if (!req.user || req.user.role !== 'admin') {
      return res.status(403).json({ success: false, error: 'Admin only' });
    }

    const Transaction = mongoose.model('transaction');
    const days = parseInt(req.query.days) || 30;
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    // Transacciones por tipo
    const byType = await Transaction.aggregate([
      { $match: { created_at: { $gte: startDate } } },
      {
        $group: {
          _id: '$type',
          count: { $sum: 1 },
          total: { $sum: '$amount' }
        }
      }
    ]);

    // Reembolsos pendientes
    const pendingRefunds = await Transaction.find({ type: 'refund', status: 'pending' })
      .populate('user', 'name email')
      .limit(10)
      .sort({ created_at: -1 });

    // Payouts pendientes
    const pendingPayouts = await Transaction.find({ type: 'payout', status: 'pending' })
      .populate('provider', 'name email')
      .limit(10)
      .sort({ created_at: -1 });

    return res.json({
      success: true,
      stats: {
        by_type: byType,
        pending_refunds: pendingRefunds,
        pending_payouts: pendingPayouts
      }
    });

  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};
