import { CacheManager } from './cache';
import pino from 'pino';

const logger = pino();

export class CacheInvalidationManager {
  private cacheManager: CacheManager;
  private webhookSubscriptions: Map<string, Set<string>> = new Map();

  constructor(cacheManager: CacheManager) {
    this.cacheManager = cacheManager;
  }

  // Invalidate flight search cache when new flights are added
  async invalidateFlightSearchCache(departure: string, arrival: string): Promise<void> {
    const pattern = `flight:search:${departure}:${arrival}:*`;
    await this.cacheManager.clearPattern(pattern);
    logger.info(`Invalidated flight search cache for ${departure}-${arrival}`);
  }

  // Invalidate all flight cache for an airline
  async invalidateAirlineFlightCache(airlineCode: string): Promise<void> {
    const pattern = `flight:*:${airlineCode}:*`;
    await this.cacheManager.clearPattern(pattern);
    logger.info(`Invalidated all flight cache for airline ${airlineCode}`);
  }

  // Invalidate pricing cache when prices change
  async invalidatePricingCache(flightId: string): Promise<void> {
    const pattern = `flight:pricing:${flightId}:*`;
    await this.cacheManager.clearPattern(pattern);
    logger.info(`Invalidated pricing cache for flight ${flightId}`);
  }

  // Invalidate seat availability cache when seats are booked
  async invalidateSeatCache(flightId: string): Promise<void> {
    const key = CacheManager.seatAvailabilityKey(flightId);
    await this.cacheManager.del(key);
    logger.info(`Invalidated seat cache for flight ${flightId}`);
  }

  // Invalidate customer profile cache when customer data changes
  async invalidateCustomerProfileCache(customerId: string): Promise<void> {
    const key = CacheManager.customerProfileKey(customerId);
    await this.cacheManager.del(key);
    logger.info(`Invalidated profile cache for customer ${customerId}`);
  }

  // Invalidate miles balance cache when miles are redeemed
  async invalidateMilesBalanceCache(milesAccountId: string): Promise<void> {
    const key = CacheManager.milesBalanceKey(milesAccountId);
    await this.cacheManager.del(key);
    logger.info(`Invalidated miles balance cache for account ${milesAccountId}`);
  }

  // Invalidate agency configuration cache
  async invalidateAgencyConfigCache(agencyId: string): Promise<void> {
    const key = CacheManager.agencyConfigKey(agencyId);
    await this.cacheManager.del(key);
    logger.info(`Invalidated config cache for agency ${agencyId}`);
  }

  // Invalidate booking cache
  async invalidateBookingCache(bookingId: string): Promise<void> {
    const key = CacheManager.bookingKey(bookingId);
    await this.cacheManager.del(key);
    logger.info(`Invalidated cache for booking ${bookingId}`);
  }

  // Subscribe to webhook events for cache invalidation
  subscribeToWebhook(eventType: string, cacheKey: string): void {
    if (!this.webhookSubscriptions.has(eventType)) {
      this.webhookSubscriptions.set(eventType, new Set());
    }
    this.webhookSubscriptions.get(eventType)!.add(cacheKey);
  }

  // Handle webhook events
  async handleWebhookEvent(eventType: string, data: any): Promise<void> {
    const cacheKeys = this.webhookSubscriptions.get(eventType);
    if (cacheKeys) {
      for (const key of cacheKeys) {
        await this.cacheManager.del(key);
      }
      logger.info(`Invalidated ${cacheKeys.size} cache entries for event ${eventType}`);
    }
  }

  // Scheduled cache cleanup - remove expired entries
  async scheduleCleanup(intervalMs: number = 3600000): Promise<void> {
    setInterval(async () => {
      try {
        // This would be database-specific cleanup
        logger.info('Running scheduled cache cleanup');
      } catch (error) {
        logger.error('Cache cleanup error:', error);
      }
    }, intervalMs);
  }

  // Cache warming strategies
  async warmFlightCache(departure: string, arrival: string, dates: string[]): Promise<void> {
    logger.info(`Warming flight search cache for ${departure}-${arrival}`);
    // Implementation would fetch and cache flight data
  }

  async warmMilesCache(customerId: string): Promise<void> {
    logger.info(`Warming miles cache for customer ${customerId}`);
    // Implementation would fetch and cache miles data
  }

  // Event-based invalidation for distributed systems
  async publishInvalidationEvent(eventType: string, data: any): Promise<void> {
    logger.info(`Publishing invalidation event: ${eventType}`, data);
    // This would be published to a message queue
  }

  // TTL-based expiration (handled by Redis)
  async setWithAutoExpiry<T>(
    key: string,
    value: T,
    ttlSeconds: number
  ): Promise<void> {
    await this.cacheManager.set(key, value, ttlSeconds);
  }

  // Lazy invalidation - mark stale
  async markStale(key: string): Promise<void> {
    await this.cacheManager.set(`${key}:stale`, true, 300);
    logger.info(`Marked cache key as stale: ${key}`);
  }

  async isStale(key: string): Promise<boolean> {
    return await this.cacheManager.exists(`${key}:stale`);
  }
}

// Strategy pattern for different invalidation strategies
export interface CacheInvalidationStrategy {
  invalidate(cacheManager: CacheManager, data: any): Promise<void>;
}

export class BookingCacheInvalidationStrategy implements CacheInvalidationStrategy {
  async invalidate(cacheManager: CacheManager, bookingData: any): Promise<void> {
    const { flightId, customerId, milesAccountId } = bookingData;

    // Invalidate all related caches
    await cacheManager.del(CacheManager.seatAvailabilityKey(flightId));
    await cacheManager.del(CacheManager.customerProfileKey(customerId));
    if (milesAccountId) {
      await cacheManager.del(CacheManager.milesBalanceKey(milesAccountId));
    }
  }
}

export class MilesCacheInvalidationStrategy implements CacheInvalidationStrategy {
  async invalidate(cacheManager: CacheManager, milesData: any): Promise<void> {
    const { milesAccountId, customerId } = milesData;

    await cacheManager.del(CacheManager.milesBalanceKey(milesAccountId));
    await cacheManager.del(CacheManager.customerProfileKey(customerId));
  }
}

export class PricingCacheInvalidationStrategy implements CacheInvalidationStrategy {
  async invalidate(cacheManager: CacheManager, pricingData: any): Promise<void> {
    const { flightId } = pricingData;

    const pattern = `flight:pricing:${flightId}:*`;
    await cacheManager.clearPattern(pattern);
  }
}
