import { Router, Request, Response } from 'express';
import proxy from 'express-http-proxy';
import { authenticate, authorize } from './middleware/authentication';
import { apiLimiter, authLimiter, searchLimiter } from './middleware/rateLimiting';

const router = Router();

const createProxy = (target: string, pathRewrite?: Record<string, string>) => {
  return proxy(target) as any;
};

// Health check - no auth needed
router.get('/health', (req: Request, res: Response) => {
  res.json({ status: 'ok', service: 'api-gateway' });
});

// Authentication endpoints
router.post(
  '/api/auth/login',
  authLimiter as any,
  createProxy(process.env.AGENCY_SERVICE_URL || 'http://localhost:3004', { '^/api/auth': '/auth' })
);

router.post(
  '/api/auth/refresh',
  authLimiter as any,
  createProxy(process.env.AGENCY_SERVICE_URL || 'http://localhost:3004', { '^/api/auth': '/auth' })
);

// Miles Service Routes
router.use('/api/miles', authenticate as any);
router.get(
  '/api/miles/balance/:customerId',
  apiLimiter as any,
  createProxy(process.env.MILES_SERVICE_URL || 'http://localhost:3001', { '^/api/miles': '' })
);

router.get(
  '/api/miles/transactions',
  apiLimiter as any,
  createProxy(process.env.MILES_SERVICE_URL || 'http://localhost:3001', { '^/api/miles': '' })
);

// Booking Service Routes
router.use('/api/bookings', authenticate as any);
router.post(
  '/api/bookings',
  apiLimiter as any,
  createProxy(process.env.BOOKING_SERVICE_URL || 'http://localhost:3002', { '^/api/bookings': '' })
);

router.get(
  '/api/bookings/:bookingId',
  apiLimiter as any,
  createProxy(process.env.BOOKING_SERVICE_URL || 'http://localhost:3002', { '^/api/bookings': '' })
);

router.patch(
  '/api/bookings/:bookingId',
  apiLimiter as any,
  createProxy(process.env.BOOKING_SERVICE_URL || 'http://localhost:3002', { '^/api/bookings': '' })
);

router.delete(
  '/api/bookings/:bookingId',
  apiLimiter as any,
  createProxy(process.env.BOOKING_SERVICE_URL || 'http://localhost:3002', { '^/api/bookings': '' })
);

// Airline Integration Service Routes (Flight Search)
router.get(
  '/api/flights/search',
  searchLimiter as any,
  authenticate as any,
  createProxy(process.env.AIRLINE_SERVICE_URL || 'http://localhost:3003', { '^/api/flights': '' })
);

router.get(
  '/api/flights/pricing',
  searchLimiter as any,
  authenticate as any,
  createProxy(process.env.AIRLINE_SERVICE_URL || 'http://localhost:3003', { '^/api/flights': '' })
);

// Agency Service Routes
router.use('/api/agencies', authenticate as any);
router.get(
  '/api/agencies',
  apiLimiter as any,
  authorize(['admin', 'agency_admin']) as any,
  createProxy(process.env.AGENCY_SERVICE_URL || 'http://localhost:3004', { '^/api/agencies': '' })
);

router.post(
  '/api/agencies',
  apiLimiter as any,
  authorize(['admin']) as any,
  createProxy(process.env.AGENCY_SERVICE_URL || 'http://localhost:3004', { '^/api/agencies': '' })
);

router.get(
  '/api/agencies/:agencyId',
  apiLimiter as any,
  authorize(['admin', 'agency_admin']) as any,
  createProxy(process.env.AGENCY_SERVICE_URL || 'http://localhost:3004', { '^/api/agencies': '' })
);

// Error handling for undefined routes
router.use((req: Request, res: Response) => {
  res.status(404).json({
    error: 'Route not found',
    path: req.path,
    method: req.method,
  });
});

export default router;
