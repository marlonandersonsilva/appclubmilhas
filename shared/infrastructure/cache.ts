import { createClient, RedisClientType } from 'redis';
import pino from 'pino';

const logger = pino();

export interface CacheConfig {
  host: string;
  port: number;
  db: number;
  password?: string;
  ttl: {
    flight_search: number;
    flight_pricing: number;
    seat_availability: number;
    customer_profile: number;
    miles_balance: number;
    agency_config: number;
  };
}

export class CacheManager {
  private client: RedisClientType;
  private config: CacheConfig;
  private isConnected = false;

  constructor(config: CacheConfig) {
    this.config = config;
    this.client = createClient({
      host: config.host,
      port: config.port,
      password: config.password,
      db: config.db,
    });

    this.client.on('error', (err) => logger.error('Redis error:', err));
    this.client.on('connect', () => {
      this.isConnected = true;
      logger.info('Redis connected');
    });
    this.client.on('disconnect', () => {
      this.isConnected = false;
      logger.warn('Redis disconnected');
    });
  }

  async connect(): Promise<void> {
    await this.client.connect();
  }

  async disconnect(): Promise<void> {
    await this.client.disconnect();
  }

  async get<T = any>(key: string): Promise<T | null> {
    try {
      const value = await this.client.get(key);
      if (!value) return null;
      return JSON.parse(value) as T;
    } catch (error) {
      logger.error(`Cache get error for key ${key}:`, error);
      return null;
    }
  }

  async set<T>(key: string, value: T, ttlSeconds?: number): Promise<void> {
    try {
      const ttl = ttlSeconds || this.config.ttl.customer_profile;
      await this.client.setEx(key, ttl, JSON.stringify(value));
    } catch (error) {
      logger.error(`Cache set error for key ${key}:`, error);
    }
  }

  async del(key: string | string[]): Promise<void> {
    try {
      const keys = Array.isArray(key) ? key : [key];
      if (keys.length > 0) {
        await this.client.del(keys);
      }
    } catch (error) {
      logger.error(`Cache delete error:`, error);
    }
  }

  async exists(key: string): Promise<boolean> {
    try {
      return (await this.client.exists(key)) === 1;
    } catch (error) {
      logger.error(`Cache exists check error for key ${key}:`, error);
      return false;
    }
  }

  async expire(key: string, seconds: number): Promise<void> {
    try {
      await this.client.expire(key, seconds);
    } catch (error) {
      logger.error(`Cache expire error for key ${key}:`, error);
    }
  }

  async getPattern(pattern: string): Promise<string[]> {
    try {
      return await this.client.keys(pattern);
    } catch (error) {
      logger.error(`Cache pattern search error for pattern ${pattern}:`, error);
      return [];
    }
  }

  async clearPattern(pattern: string): Promise<void> {
    try {
      const keys = await this.getPattern(pattern);
      if (keys.length > 0) {
        await this.del(keys);
      }
    } catch (error) {
      logger.error(`Cache clear pattern error for pattern ${pattern}:`, error);
    }
  }

  async flushDb(): Promise<void> {
    try {
      await this.client.flushDb();
      logger.info('Redis database flushed');
    } catch (error) {
      logger.error('Cache flush error:', error);
    }
  }

  isReady(): boolean {
    return this.isConnected;
  }

  // Cache key builders
  static flightSearchKey(departure: string, arrival: string, date: string): string {
    return `flight:search:${departure}:${arrival}:${date}`;
  }

  static flightPricingKey(flightId: string, passengerCount: number): string {
    return `flight:pricing:${flightId}:${passengerCount}`;
  }

  static seatAvailabilityKey(flightId: string): string {
    return `flight:seats:${flightId}`;
  }

  static customerProfileKey(customerId: string): string {
    return `customer:${customerId}:profile`;
  }

  static milesBalanceKey(milesAccountId: string): string {
    return `miles:${milesAccountId}:balance`;
  }

  static agencyConfigKey(agencyId: string): string {
    return `agency:${agencyId}:config`;
  }

  static bookingKey(bookingId: string): string {
    return `booking:${bookingId}`;
  }
}

export function createCacheManager(config?: Partial<CacheConfig>): CacheManager {
  const defaultConfig: CacheConfig = {
    host: process.env.REDIS_HOST || 'localhost',
    port: parseInt(process.env.REDIS_PORT || '6379'),
    db: parseInt(process.env.REDIS_DB || '0'),
    password: process.env.REDIS_PASSWORD,
    ttl: {
      flight_search: parseInt(process.env.CACHE_TTL_FLIGHT_SEARCH || '300'),
      flight_pricing: parseInt(process.env.CACHE_TTL_FLIGHT_PRICING || '120'),
      seat_availability: parseInt(process.env.CACHE_TTL_SEAT_AVAILABILITY || '30'),
      customer_profile: parseInt(process.env.CACHE_TTL_CUSTOMER_PROFILE || '3600'),
      miles_balance: parseInt(process.env.CACHE_TTL_MILES_BALANCE || '1800'),
      agency_config: parseInt(process.env.CACHE_TTL_AGENCY_CONFIG || '7200'),
    },
  };

  return new CacheManager({ ...defaultConfig, ...config });
}
