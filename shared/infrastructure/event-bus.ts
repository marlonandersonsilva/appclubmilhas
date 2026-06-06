import { MessageQueueManager, BaseEvent } from './message-queue';
import pino from 'pino';

const logger = pino();

export const EVENT_TOPICS = {
  BOOKINGS: 'airline.bookings',
  MILES: 'airline.miles',
  FLIGHTS: 'airline.flights',
  PRICING: 'airline.pricing',
  NOTIFICATIONS: 'airline.notifications',
  AUDIT: 'airline.audit',
  INTEGRATIONS: 'airline.integrations',
} as const;

export interface EventHandler<T extends BaseEvent = BaseEvent> {
  handle(event: T): Promise<void>;
  canHandle(event: BaseEvent): boolean;
}

export class EventBus {
  private messageQueue: MessageQueueManager;
  private handlers: Map<string, Set<EventHandler>> = new Map();

  constructor(messageQueue: MessageQueueManager) {
    this.messageQueue = messageQueue;
  }

  async publishEvent<T extends BaseEvent>(topic: string, event: T): Promise<void> {
    try {
      await this.messageQueue.publishEvent(topic, [event]);
      logger.info(`Published event: ${event.type} to topic: ${topic}`);
    } catch (error) {
      logger.error(`Failed to publish event ${event.type}:`, error);
      throw error;
    }
  }

  async publishEvents<T extends BaseEvent>(topic: string, events: T[]): Promise<void> {
    try {
      await this.messageQueue.publishEvent(topic, events);
      logger.info(`Published ${events.length} events to topic: ${topic}`);
    } catch (error) {
      logger.error(`Failed to publish events:`, error);
      throw error;
    }
  }

  subscribe<T extends BaseEvent>(eventType: string, handler: EventHandler<T>): void {
    if (!this.handlers.has(eventType)) {
      this.handlers.set(eventType, new Set());
    }
    this.handlers.get(eventType)!.add(handler);
    logger.info(`Registered handler for event type: ${eventType}`);
  }

  unsubscribe<T extends BaseEvent>(eventType: string, handler: EventHandler<T>): void {
    const handlers = this.handlers.get(eventType);
    if (handlers) {
      handlers.delete(handler);
    }
  }

  async processEvent(event: BaseEvent): Promise<void> {
    const handlers = this.handlers.get(event.type);
    if (!handlers) {
      logger.warn(`No handlers registered for event type: ${event.type}`);
      return;
    }

    for (const handler of handlers) {
      if (handler.canHandle(event)) {
        try {
          await handler.handle(event);
        } catch (error) {
          logger.error(`Error handling event ${event.type}:`, error);
        }
      }
    }
  }

  async setupSubscriptions(): Promise<void> {
    for (const [eventType, handlers] of this.handlers) {
      if (handlers.size > 0) {
        const topic = this.getTopicForEventType(eventType);
        await this.messageQueue.subscribe(topic, 'airline-miles-group', async (event) => {
          await this.processEvent(event);
        });
      }
    }
  }

  private getTopicForEventType(eventType: string): string {
    if (eventType.startsWith('booking.')) return EVENT_TOPICS.BOOKINGS;
    if (eventType.startsWith('miles.')) return EVENT_TOPICS.MILES;
    if (eventType.startsWith('flight.')) return EVENT_TOPICS.FLIGHTS;
    if (eventType.startsWith('price.')) return EVENT_TOPICS.PRICING;
    if (eventType.startsWith('notification.')) return EVENT_TOPICS.NOTIFICATIONS;
    if (eventType.startsWith('audit.')) return EVENT_TOPICS.AUDIT;
    return EVENT_TOPICS.INTEGRATIONS;
  }
}

// Booking Event Handlers
export class SendBookingConfirmationNotificationHandler implements EventHandler {
  async handle(event: any): Promise<void> {
    logger.info(`Sending booking confirmation notification for booking ${event.aggregateId}`);
    // Implementation would send email/SMS notification
  }

  canHandle(event: BaseEvent): boolean {
    return event.type === 'booking.confirmed';
  }
}

export class LogBookingEventHandler implements EventHandler {
  async handle(event: any): Promise<void> {
    logger.info(`Logging booking event: ${event.type}`, event);
  }

  canHandle(event: BaseEvent): boolean {
    return event.type.startsWith('booking.');
  }
}

// Miles Event Handlers
export class UpdateMilesBalanceHandler implements EventHandler {
  async handle(event: any): Promise<void> {
    logger.info(`Updating miles balance for account ${event.milesAccountId}`);
    // Implementation would update database
  }

  canHandle(event: BaseEvent): boolean {
    return event.type === 'miles.redeemed' || event.type === 'miles.credited';
  }
}

export class InvalidateMilesCacheHandler implements EventHandler {
  async handle(event: any): Promise<void> {
    logger.info(`Invalidating miles cache for account ${event.milesAccountId}`);
    // Implementation would invalidate cache
  }

  canHandle(event: BaseEvent): boolean {
    return event.type.startsWith('miles.');
  }
}

// Flight Event Handlers
export class CacheFlightSearchResultsHandler implements EventHandler {
  async handle(event: any): Promise<void> {
    logger.info(`Caching flight search results for ${event.departure}-${event.arrival}`);
    // Implementation would cache results
  }

  canHandle(event: BaseEvent): boolean {
    return event.type === 'flight.search';
  }
}

// Pricing Event Handlers
export class InvalidatePricingCacheHandler implements EventHandler {
  async handle(event: any): Promise<void> {
    logger.info(`Invalidating pricing cache for flight ${event.flightId}`);
    // Implementation would invalidate cache
  }

  canHandle(event: BaseEvent): boolean {
    return event.type === 'price.changed';
  }
}

export class SendPriceAlertHandler implements EventHandler {
  async handle(event: any): Promise<void> {
    logger.info(`Sending price alert for flight ${event.flightId}`);
    // Implementation would send notification
  }

  canHandle(event: BaseEvent): boolean {
    return event.type === 'price.changed' && event.newPrice < event.oldPrice;
  }
}

// Audit Event Handlers
export class LogAuditEventHandler implements EventHandler {
  async handle(event: any): Promise<void> {
    logger.info(`Logging audit event: ${event.type}`, event);
    // Implementation would log to database
  }

  canHandle(event: BaseEvent): boolean {
    return event.type.startsWith('audit.');
  }
}

// Event Publishing Helpers
export async function publishBookingEvent(
  eventBus: EventBus,
  type: string,
  data: any
): Promise<void> {
  const event: BaseEvent = {
    id: data.id || `booking-${Date.now()}`,
    aggregateId: data.bookingId,
    type,
    timestamp: new Date(),
    version: 1,
    correlationId: data.correlationId,
    ...data,
  };

  await eventBus.publishEvent(EVENT_TOPICS.BOOKINGS, event);
}

export async function publishMilesEvent(
  eventBus: EventBus,
  type: string,
  data: any
): Promise<void> {
  const event: BaseEvent = {
    id: data.id || `miles-${Date.now()}`,
    aggregateId: data.milesAccountId,
    type,
    timestamp: new Date(),
    version: 1,
    correlationId: data.correlationId,
    ...data,
  };

  await eventBus.publishEvent(EVENT_TOPICS.MILES, event);
}

export async function publishFlightEvent(
  eventBus: EventBus,
  type: string,
  data: any
): Promise<void> {
  const event: BaseEvent = {
    id: data.id || `flight-${Date.now()}`,
    aggregateId: data.flightId,
    type,
    timestamp: new Date(),
    version: 1,
    correlationId: data.correlationId,
    ...data,
  };

  await eventBus.publishEvent(EVENT_TOPICS.FLIGHTS, event);
}

export async function publishAuditEvent(
  eventBus: EventBus,
  type: string,
  data: any
): Promise<void> {
  const event: BaseEvent = {
    id: data.id || `audit-${Date.now()}`,
    aggregateId: data.entityId,
    type,
    timestamp: new Date(),
    version: 1,
    ...data,
  };

  await eventBus.publishEvent(EVENT_TOPICS.AUDIT, event);
}
