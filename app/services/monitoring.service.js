/**
 * Monitoring Service para JoltCab
 * Monitoreo básico de rendimiento y errores
 */

const fs = require('fs');
const path = require('path');

class MonitoringService {
  constructor() {
    this.metrics = {
      requests: {
        total: 0,
        success: 0,
        errors: 0,
        byEndpoint: {}
      },
      performance: {
        avgResponseTime: 0,
        slowestEndpoints: []
      },
      errors: [],
      system: {
        startTime: Date.now(),
        uptime: 0
      }
    };

    this.logDir = path.join(__dirname, '../../logs');
    this.ensureLogDirectory();
  }

  /**
   * Asegurar que existe el directorio de logs
   */
  ensureLogDirectory() {
    if (!fs.existsSync(this.logDir)) {
      fs.mkdirSync(this.logDir, { recursive: true });
    }
  }

  /**
   * Middleware para monitorear requests
   */
  requestMonitor() {
    return (req, res, next) => {
      const startTime = Date.now();
      const endpoint = `${req.method} ${req.path}`;

      // Capturar respuesta
      const originalSend = res.send;
      res.send = function(data) {
        const duration = Date.now() - startTime;
        
        // Registrar métrica
        monitoringService.recordRequest(endpoint, res.statusCode, duration);
        
        return originalSend.call(this, data);
      };

      next();
    };
  }

  /**
   * Registrar request
   */
  recordRequest(endpoint, statusCode, duration) {
    this.metrics.requests.total++;

    if (statusCode >= 200 && statusCode < 400) {
      this.metrics.requests.success++;
    } else {
      this.metrics.requests.errors++;
    }

    // Por endpoint
    if (!this.metrics.requests.byEndpoint[endpoint]) {
      this.metrics.requests.byEndpoint[endpoint] = {
        count: 0,
        avgTime: 0,
        errors: 0
      };
    }

    const endpointMetrics = this.metrics.requests.byEndpoint[endpoint];
    endpointMetrics.count++;
    endpointMetrics.avgTime = 
      (endpointMetrics.avgTime * (endpointMetrics.count - 1) + duration) / endpointMetrics.count;

    if (statusCode >= 400) {
      endpointMetrics.errors++;
    }

    // Actualizar endpoints más lentos
    this.updateSlowestEndpoints(endpoint, duration);

    // Log si es muy lento (> 3 segundos)
    if (duration > 3000) {
      this.logSlowRequest(endpoint, duration);
    }
  }

  /**
   * Actualizar endpoints más lentos
   */
  updateSlowestEndpoints(endpoint, duration) {
    const existing = this.metrics.performance.slowestEndpoints.find(e => e.endpoint === endpoint);
    
    if (existing) {
      if (duration > existing.duration) {
        existing.duration = duration;
      }
    } else {
      this.metrics.performance.slowestEndpoints.push({ endpoint, duration });
    }

    // Mantener solo top 10
    this.metrics.performance.slowestEndpoints = 
      this.metrics.performance.slowestEndpoints
        .sort((a, b) => b.duration - a.duration)
        .slice(0, 10);
  }

  /**
   * Registrar error
   */
  recordError(error, context = {}) {
    const errorLog = {
      timestamp: new Date().toISOString(),
      message: error.message,
      stack: error.stack,
      context: context
    };

    this.metrics.errors.push(errorLog);

    // Mantener solo últimos 100 errores
    if (this.metrics.errors.length > 100) {
      this.metrics.errors = this.metrics.errors.slice(-100);
    }

    // Log a archivo
    this.logError(errorLog);

    // Log a consola
    console.error('❌ Error:', error.message);
    if (context.endpoint) {
      console.error('   Endpoint:', context.endpoint);
    }
  }

  /**
   * Log de request lento
   */
  logSlowRequest(endpoint, duration) {
    const log = {
      timestamp: new Date().toISOString(),
      type: 'SLOW_REQUEST',
      endpoint: endpoint,
      duration: duration
    };

    this.writeLog('slow-requests.log', JSON.stringify(log));
    console.warn(`⚠️  Slow request: ${endpoint} (${duration}ms)`);
  }

  /**
   * Log de error
   */
  logError(errorLog) {
    this.writeLog('errors.log', JSON.stringify(errorLog));
  }

  /**
   * Escribir log a archivo
   */
  writeLog(filename, content) {
    const logPath = path.join(this.logDir, filename);
    const logLine = content + '\n';

    fs.appendFile(logPath, logLine, (err) => {
      if (err) {
        console.error('Error writing log:', err);
      }
    });
  }

  /**
   * Obtener métricas
   */
  getMetrics() {
    const uptime = Date.now() - this.metrics.system.startTime;
    const uptimeHours = (uptime / (1000 * 60 * 60)).toFixed(2);

    return {
      requests: {
        total: this.metrics.requests.total,
        success: this.metrics.requests.success,
        errors: this.metrics.requests.errors,
        successRate: this.metrics.requests.total > 0
          ? ((this.metrics.requests.success / this.metrics.requests.total) * 100).toFixed(2) + '%'
          : '0%'
      },
      performance: {
        slowestEndpoints: this.metrics.performance.slowestEndpoints
      },
      errors: {
        total: this.metrics.errors.length,
        recent: this.metrics.errors.slice(-10)
      },
      system: {
        uptime: `${uptimeHours} hours`,
        memory: {
          used: (process.memoryUsage().heapUsed / 1024 / 1024).toFixed(2) + ' MB',
          total: (process.memoryUsage().heapTotal / 1024 / 1024).toFixed(2) + ' MB'
        },
        cpu: process.cpuUsage()
      },
      topEndpoints: this.getTopEndpoints()
    };
  }

  /**
   * Obtener endpoints más usados
   */
  getTopEndpoints() {
    return Object.entries(this.metrics.requests.byEndpoint)
      .map(([endpoint, metrics]) => ({
        endpoint,
        count: metrics.count,
        avgTime: Math.round(metrics.avgTime),
        errors: metrics.errors
      }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 10);
  }

  /**
   * Resetear métricas
   */
  resetMetrics() {
    this.metrics = {
      requests: {
        total: 0,
        success: 0,
        errors: 0,
        byEndpoint: {}
      },
      performance: {
        avgResponseTime: 0,
        slowestEndpoints: []
      },
      errors: [],
      system: {
        startTime: Date.now(),
        uptime: 0
      }
    };
  }

  /**
   * Health check
   */
  async healthCheck() {
    const metrics = this.getMetrics();
    const errorRate = this.metrics.requests.total > 0
      ? (this.metrics.requests.errors / this.metrics.requests.total) * 100
      : 0;

    return {
      status: errorRate < 5 ? 'healthy' : errorRate < 20 ? 'degraded' : 'unhealthy',
      uptime: metrics.system.uptime,
      memory: metrics.system.memory,
      requests: metrics.requests,
      errorRate: errorRate.toFixed(2) + '%'
    };
  }

  /**
   * Generar reporte diario
   */
  generateDailyReport() {
    const metrics = this.getMetrics();
    const report = {
      date: new Date().toISOString().split('T')[0],
      summary: {
        totalRequests: metrics.requests.total,
        successRate: metrics.requests.successRate,
        totalErrors: metrics.errors.total
      },
      topEndpoints: metrics.topEndpoints,
      slowestEndpoints: metrics.performance.slowestEndpoints,
      recentErrors: metrics.errors.recent
    };

    const reportPath = path.join(this.logDir, `report-${report.date}.json`);
    fs.writeFileSync(reportPath, JSON.stringify(report, null, 2));

    console.log(`📊 Daily report generated: ${reportPath}`);
    return report;
  }
}

// Singleton
const monitoringService = new MonitoringService();

module.exports = monitoringService;
