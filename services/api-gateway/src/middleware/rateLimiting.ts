import rateLimit from 'express-rate-limit';
import RedisStore from 'rate-limit-redis';
import { createClient } from 'redis';

const redisClient = createClient({
  socket: {
    host: process.env.REDIS_HOST || 'localhost',
    port: parseInt(process.env.REDIS_PORT || '6379'),
  },
});

redisClient.connect().catch(console.error);

export const createRateLimiter = (options: {
  windowMs?: number;
  max?: number;
  keyGenerator?: (req: any) => string;
  skip?: (req: any) => boolean;
} = {}) => {
  return rateLimit({
    store: new (RedisStore as any)({
      client: redisClient,
      prefix: 'rl:',
    }),
    windowMs: options.windowMs || 15 * 60 * 1000,
    max: options.max || 100,
    keyGenerator: options.keyGenerator || ((req: any) => req.ip || 'unknown'),
    skip: options.skip || (() => false),
    message: 'Too many requests, please try again later.',
    standardHeaders: true,
    legacyHeaders: false,
  } as any);
};

// Default rate limiters
export const apiLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 100,
});

export const authLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 5,
});

export const searchLimiter = createRateLimiter({
  windowMs: 1 * 60 * 1000,
  max: 30,
});

// Agency-specific rate limiter
export const createAgencyLimiter = (agencyId: string) => {
  return createRateLimiter({
    windowMs: 60 * 60 * 1000,
    max: 10000,
    keyGenerator: () => `agency:${agencyId}`,
  });
};
