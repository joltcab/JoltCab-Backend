/**
 * Rutas de Monitoreo y Cache
 */

const cacheService = require('../services/cache.service');
const monitoringService = require('../services/monitoring.service');

module.exports = function(app) {
  
  // ============================================
  // HEALTH CHECK
  // ============================================
  
  /**
   * Health check del sistema
   */
  app.get('/health', async (req, res) => {
    try {
      const health = await monitoringService.healthCheck();
      const cacheStats = cacheService.getStats();
      
      res.json({
        ...health,
        cache: {
          connected: cacheService.isReady(),
          stats: cacheStats
        },
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      res.status(500).json({
        status: 'error',
        message: error.message
      });
    }
  });

  // ============================================
  // MÉTRICAS
  // ============================================
  
  /**
   * Obtener métricas del sistema
   */
  app.get('/metrics', (req, res) => {
    try {
      const metrics = monitoringService.getMetrics();
      const cacheStats = cacheService.getStats();
      
      res.json({
        monitoring: metrics,
        cache: cacheStats,
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  });

  /**
   * Resetear métricas
   */
  app.post('/metrics/reset', (req, res) => {
    try {
      monitoringService.resetMetrics();
      cacheService.resetStats();
      
      res.json({
        success: true,
        message: 'Metrics reset successfully'
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  });

  /**
   * Generar reporte diario
   */
  app.post('/metrics/report', (req, res) => {
    try {
      const report = monitoringService.generateDailyReport();
      
      res.json({
        success: true,
        report: report
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  });

  // ============================================
  // CACHE
  // ============================================
  
  /**
   * Obtener estadísticas del cache
   */
  app.get('/cache/stats', (req, res) => {
    try {
      const stats = cacheService.getStats();
      
      res.json({
        success: true,
        stats: stats,
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  });

  /**
   * Limpiar cache
   */
  app.post('/cache/flush', async (req, res) => {
    try {
      await cacheService.flush();
      
      res.json({
        success: true,
        message: 'Cache cleared successfully'
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  });

  /**
   * Invalidar cache de usuario
   */
  app.post('/cache/invalidate/user/:userId', async (req, res) => {
    try {
      await cacheService.invalidateUser(req.params.userId);
      
      res.json({
        success: true,
        message: `User ${req.params.userId} cache invalidated`
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  });

  /**
   * Invalidar cache de viaje
   */
  app.post('/cache/invalidate/trip/:tripId', async (req, res) => {
    try {
      await cacheService.invalidateTrip(req.params.tripId);
      
      res.json({
        success: true,
        message: `Trip ${req.params.tripId} cache invalidated`
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  });

  console.log('✅ Monitoring and Cache routes configured');
};
