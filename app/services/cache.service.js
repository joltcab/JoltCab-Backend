/**
 * Redis Cache Service para JoltCab
 * Mejora el rendimiento cachando datos frecuentes
 */

const redis = require('redis');

class CacheService {
  constructor() {
    this.client = null;
    this.isConnected = false;
    this.stats = {
      hits: 0,
      misses: 0,
      sets: 0,
      deletes: 0
    };
  }

  /**
   * Conectar a Redis
   */
  async connect() {
    try {
      const REDIS_URL = process.env.REDIS_URL || 
                        `redis://${process.env.REDIS_HOST || 'localhost'}:${process.env.REDIS_PORT || 6379}`;
      
      this.client = redis.createClient({
        url: REDIS_URL,
        socket: {
          reconnectStrategy: (retries) => {
            if (retries > 10) {
              console.error('❌ Redis: Max reconnection attempts reached');
              return new Error('Max reconnection attempts reached');
            }
            return Math.min(retries * 100, 3000);
          }
        }
      });

      this.client.on('error', (err) => {
        console.error('❌ Redis Error:', err.message);
        this.isConnected = false;
      });

      this.client.on('connect', () => {
        console.log('🔄 Redis: Connecting...');
      });

      this.client.on('ready', () => {
        console.log('✅ Redis: Connected and ready');
        this.isConnected = true;
      });

      this.client.on('reconnecting', () => {
        console.log('🔄 Redis: Reconnecting...');
      });

      await this.client.connect();
      
      return true;
    } catch (error) {
      console.error('❌ Redis connection failed:', error.message);
      console.log('⚠️  Running without cache (degraded mode)');
      this.isConnected = false;
      return false;
    }
  }

  /**
   * Obtener valor del cache
   */
  async get(key) {
    if (!this.isConnected) return null;

    try {
      const value = await this.client.get(key);
      
      if (value) {
        this.stats.hits++;
        return JSON.parse(value);
      } else {
        this.stats.misses++;
        return null;
      }
    } catch (error) {
      console.error(`Redis GET error for key ${key}:`, error.message);
      return null;
    }
  }

  /**
   * Guardar valor en cache
   */
  async set(key, value, ttl = 300) {
    if (!this.isConnected) return false;

    try {
      const serialized = JSON.stringify(value);
      await this.client.setEx(key, ttl, serialized);
      this.stats.sets++;
      return true;
    } catch (error) {
      console.error(`Redis SET error for key ${key}:`, error.message);
      return false;
    }
  }

  /**
   * Eliminar valor del cache
   */
  async del(key) {
    if (!this.isConnected) return false;

    try {
      await this.client.del(key);
      this.stats.deletes++;
      return true;
    } catch (error) {
      console.error(`Redis DEL error for key ${key}:`, error.message);
      return false;
    }
  }

  /**
   * Eliminar múltiples keys por patrón
   */
  async delPattern(pattern) {
    if (!this.isConnected) return 0;

    try {
      const keys = await this.client.keys(pattern);
      if (keys.length > 0) {
        await this.client.del(keys);
        this.stats.deletes += keys.length;
        return keys.length;
      }
      return 0;
    } catch (error) {
      console.error(`Redis DEL pattern error for ${pattern}:`, error.message);
      return 0;
    }
  }

  /**
   * Cachear resultado de función
   */
  async wrap(key, fn, ttl = 300) {
    // Intentar obtener del cache
    const cached = await this.get(key);
    if (cached !== null) {
      return cached;
    }

    // Si no está en cache, ejecutar función
    const result = await fn();
    
    // Guardar en cache
    await this.set(key, result, ttl);
    
    return result;
  }

  /**
   * Cachear conductores cercanos
   */
  async cacheNearbyDrivers(latitude, longitude, radius, drivers, ttl = 30) {
    const key = `drivers:nearby:${latitude.toFixed(4)}:${longitude.toFixed(4)}:${radius}`;
    await this.set(key, drivers, ttl);
  }

  /**
   * Obtener conductores cercanos del cache
   */
  async getNearbyDrivers(latitude, longitude, radius) {
    const key = `drivers:nearby:${latitude.toFixed(4)}:${longitude.toFixed(4)}:${radius}`;
    return await this.get(key);
  }

  /**
   * Cachear detalles de usuario
   */
  async cacheUser(userId, userData, ttl = 600) {
    const key = `user:${userId}`;
    await this.set(key, userData, ttl);
  }

  /**
   * Obtener usuario del cache
   */
  async getUser(userId) {
    const key = `user:${userId}`;
    return await this.get(key);
  }

  /**
   * Invalidar cache de usuario
   */
  async invalidateUser(userId) {
    const key = `user:${userId}`;
    await this.del(key);
  }

  /**
   * Cachear viaje
   */
  async cacheTrip(tripId, tripData, ttl = 300) {
    const key = `trip:${tripId}`;
    await this.set(key, tripData, ttl);
  }

  /**
   * Obtener viaje del cache
   */
  async getTrip(tripId) {
    const key = `trip:${tripId}`;
    return await this.get(key);
  }

  /**
   * Invalidar cache de viaje
   */
  async invalidateTrip(tripId) {
    const key = `trip:${tripId}`;
    await this.del(key);
  }

  /**
   * Cachear configuración
   */
  async cacheSettings(settings, ttl = 3600) {
    const key = 'settings:global';
    await this.set(key, settings, ttl);
  }

  /**
   * Obtener configuración del cache
   */
  async getSettings() {
    const key = 'settings:global';
    return await this.get(key);
  }

  /**
   * Obtener estadísticas del cache
   */
  getStats() {
    const hitRate = this.stats.hits + this.stats.misses > 0
      ? ((this.stats.hits / (this.stats.hits + this.stats.misses)) * 100).toFixed(2)
      : 0;

    return {
      ...this.stats,
      hitRate: `${hitRate}%`,
      isConnected: this.isConnected
    };
  }

  /**
   * Resetear estadísticas
   */
  resetStats() {
    this.stats = {
      hits: 0,
      misses: 0,
      sets: 0,
      deletes: 0
    };
  }

  /**
   * Limpiar todo el cache
   */
  async flush() {
    if (!this.isConnected) return false;

    try {
      await this.client.flushAll();
      console.log('✅ Redis: Cache cleared');
      return true;
    } catch (error) {
      console.error('Redis FLUSH error:', error.message);
      return false;
    }
  }

  /**
   * Desconectar
   */
  async disconnect() {
    if (this.client && this.isConnected) {
      await this.client.quit();
      this.isConnected = false;
      console.log('✅ Redis: Disconnected');
    }
  }

  /**
   * Verificar si está conectado
   */
  isReady() {
    return this.isConnected;
  }
}

// Singleton
const cacheService = new CacheService();

module.exports = cacheService;
