import { Kafka, KafkaConfig, Producer, Consumer, logLevel } from 'kafkajs';
import pino from 'pino';

const logger = pino();

export interface MessageQueueConfig {
  brokers: string[];
  clientId: string;
  connectionTimeout?: number;
  requestTimeout?: number;
  logLevel?: string;
}

export class MessageQueueManager {
  private kafka: Kafka;
  private producer: Producer | null = null;
  private consumers: Map<string, Consumer> = new Map();
  private config: MessageQueueConfig;
  private isConnected = false;

  constructor(config: MessageQueueConfig) {
    this.config = config;

    const kafkaConfig: KafkaConfig = {
      clientId: config.clientId,
      brokers: config.brokers,
      connectionTimeout: config.connectionTimeout || 10000,
      requestTimeout: config.requestTimeout || 30000,
      logLevel: this.mapLogLevel(config.logLevel || 'info'),
    };

    this.kafka = new Kafka(kafkaConfig);
  }

  private mapLogLevel(level: string): number {
    const levels: { [key: string]: number } = {
      debug: logLevel.DEBUG,
      info: logLevel.INFO,
      warn: logLevel.WARN,
      error: logLevel.ERROR,
    };
    return levels[level] || logLevel.INFO;
  }

  async connect(): Promise<void> {
    try {
      this.producer = this.kafka.producer();
      await this.producer.connect();
      this.isConnected = true;
      logger.info('Kafka producer connected');
    } catch (error) {
      logger.error('Failed to connect Kafka producer:', error);
      throw error;
    }
  }

  async disconnect(): Promise<void> {
    try {
      if (this.producer) {
        await this.producer.disconnect();
      }
      for (const consumer of this.consumers.values()) {
        await consumer.disconnect();
      }
      this.isConnected = false;
      logger.info('Kafka disconnected');
    } catch (error) {
      logger.error('Error disconnecting Kafka:', error);
    }
  }

  async publishEvent(topic: string, events: any[]): Promise<void> {
    if (!this.producer || !this.isConnected) {
      throw new Error('Kafka producer not connected');
    }

    try {
      const messages = events.map((event) => ({
        key: event.aggregateId || event.id,
        value: JSON.stringify(event),
        headers: {
          'event-type': event.type,
          'timestamp': new Date().toISOString(),
          'correlation-id': event.correlationId || '',
        },
      }));

      await this.producer.send({
        topic,
        messages,
        timeout: 30000,
        compression: 1, // Gzip compression
      });

      logger.info(`Published ${events.length} events to topic ${topic}`);
    } catch (error) {
      logger.error(`Failed to publish events to topic ${topic}:`, error);
      throw error;
    }
  }

  async subscribe(
    topic: string,
    groupId: string,
    handler: (message: any) => Promise<void>
  ): Promise<void> {
    try {
      const consumer = this.kafka.consumer({ groupId });
      await consumer.connect();

      await consumer.subscribe({ topic, fromBeginning: false });

      await consumer.run({
        eachMessage: async ({ topic, partition, message }) => {
          try {
            const event = JSON.parse(message.value?.toString() || '{}');
            event.headers = message.headers;
            await handler(event);
          } catch (error) {
            logger.error(`Error processing message from topic ${topic}:`, error);
          }
        },
      });

      this.consumers.set(groupId, consumer);
      logger.info(`Subscribed to topic ${topic} with group ${groupId}`);
    } catch (error) {
      logger.error(`Failed to subscribe to topic ${topic}:`, error);
      throw error;
    }
  }

  async createTopic(topic: string, partitions: number = 3, replicationFactor: number = 1): Promise<void> {
    try {
      const admin = this.kafka.admin();
      await admin.connect();

      const existingTopics = await admin.fetchTopicMetadata({ topics: [topic] });

      if (existingTopics.topics.length === 0) {
        await admin.createTopics({
          topics: [
            {
              topic,
              numPartitions: partitions,
              replicationFactor,
            },
          ],
        });
        logger.info(`Created topic: ${topic}`);
      }

      await admin.disconnect();
    } catch (error) {
      logger.error(`Error creating topic ${topic}:`, error);
    }
  }

  isReady(): boolean {
    return this.isConnected;
  }
}

export async function createMessageQueueManager(config?: Partial<MessageQueueConfig>): Promise<MessageQueueManager> {
  const defaultConfig: MessageQueueConfig = {
    brokers: (process.env.KAFKA_BROKERS || 'localhost:9092').split(','),
    clientId: process.env.KAFKA_CLIENT_ID || 'airline-miles-app',
    connectionTimeout: parseInt(process.env.KAFKA_CONNECTION_TIMEOUT || '10000'),
    requestTimeout: parseInt(process.env.KAFKA_REQUEST_TIMEOUT || '30000'),
    logLevel: process.env.LOG_LEVEL || 'info',
  };

  const manager = new MessageQueueManager({ ...defaultConfig, ...config });
  await manager.connect();
  return manager;
}

// Event type definitions
export interface BaseEvent {
  id: string;
  aggregateId: string;
  type: string;
  timestamp: Date;
  version: number;
  correlationId?: string;
  causationId?: string;
}

export interface BookingCreatedEvent extends BaseEvent {
  type: 'booking.created';
  customerId: string;
  flightId: string;
  totalPrice: number;
}

export interface BookingConfirmedEvent extends BaseEvent {
  type: 'booking.confirmed';
  confirmationNumber: string;
  customerId: string;
}

export interface MilesRedeemedEvent extends BaseEvent {
  type: 'miles.redeemed';
  milesAccountId: string;
  amount: number;
  bookingId: string;
}

export interface FlightSearchEvent extends BaseEvent {
  type: 'flight.search';
  departure: string;
  arrival: string;
  date: string;
  agencyId: string;
}

export interface PriceChangedEvent extends BaseEvent {
  type: 'price.changed';
  flightId: string;
  oldPrice: number;
  newPrice: number;
}

export interface SeatAvailabilityChangedEvent extends BaseEvent {
  type: 'seat.availability.changed';
  flightId: string;
  availableSeats: number;
}
