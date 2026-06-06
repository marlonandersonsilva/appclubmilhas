import { Router, Request, Response } from 'express';
import { createProxyMiddleware } from 'express-http-proxy';
import { authenticate, authorize } from './middleware/authentication';
import { apiLimiter, authLimiter, searchLimiter } from './middleware/rateLimiting';

const router = Router();

// Health check - no auth needed
router.get('/health', (req: Request, res: Response) => {
  res.json({ status: 'ok', service: 'api-gateway' });
});

// Authentication endpoints
router.post(
  '/api/auth/login',
  authLimiter,
  createProxyMiddleware({
    target: process.env.AGENCY_SERVICE_URL || 'http://localhost:3004',
    changeOrigin: true,
    pathRewrite: { '^/api/auth': '/auth' },
  })
);

router.post(
  '/api/auth/refresh',
  authLimiter,
  createProxyMiddleware({
    target: process.env.AGENCY_SERVICE_URL || 'http://localhost:3004',
    changeOrigin: true,
    pathRewrite: { '^/api/auth': '/auth' },
  })
);

// Miles Service Routes
router.use('/api/miles', authenticate);
router.get(
  '/api/miles/balance/:customerId',
  apiLimiter,
  createProxyMiddleware({
    target: process.env.MILES_SERVICE_URL || 'http://localhost:3001',
    changeOrigin: true,
    pathRewrite: { '^/api/miles': '' },
  })
);

router.get(
  '/api/miles/transactions',
  apiLimiter,
  createProxyMiddleware({
    target: process.env.MILES_SERVICE_URL || 'http://localhost:3001',
    changeOrigin: true,
    pathRewrite: { '^/api/miles': '' },
  })
);

// Booking Service Routes
router.use('/api/bookings', authenticate);
router.post(
  '/api/bookings',
  apiLimiter,
  createProxyMiddleware({
    target: process.env.BOOKING_SERVICE_URL || 'http://localhost:3002',
    changeOrigin: true,
    pathRewrite: { '^/api/bookings': '' },
  })
);

router.get(
  '/api/bookings/:bookingId',
  apiLimiter,
  createProxyMiddleware({
    target: process.env.BOOKING_SERVICE_URL || 'http://localhost:3002',
    changeOrigin: true,
    pathRewrite: { '^/api/bookings': '' },
  })
);

router.patch(
  '/api/bookings/:bookingId',
  apiLimiter,
  createProxyMiddleware({
    target: process.env.BOOKING_SERVICE_URL || 'http://localhost:3002',
    changeOrigin: true,
    pathRewrite: { '^/api/bookings': '' },
  })
);

router.delete(
  '/api/bookings/:bookingId',
  apiLimiter,
  createProxyMiddleware({
    target: process.env.BOOKING_SERVICE_URL || 'http://localhost:3002',
    changeOrigin: true,
    pathRewrite: { '^/api/bookings': '' },
  })
);

// Airline Integration Service Routes (Flight Search)
router.get(
  '/api/flights/search',
  searchLimiter,
  authenticate,
  createProxyMiddleware({
    target: process.env.AIRLINE_SERVICE_URL || 'http://localhost:3003',
    changeOrigin: true,
    pathRewrite: { '^/api/flights': '' },
  })
);

router.get(
  '/api/flights/pricing',
  searchLimiter,
  authenticate,
  createProxyMiddleware({
    target: process.env.AIRLINE_SERVICE_URL || 'http://localhost:3003',
    changeOrigin: true,
    pathRewrite: { '^/api/flights': '' },
  })
);

// Agency Service Routes
router.use('/api/agencies', authenticate);
router.get(
  '/api/agencies',
  apiLimiter,
  authorize(['admin', 'agency_admin']),
  createProxyMiddleware({
    target: process.env.AGENCY_SERVICE_URL || 'http://localhost:3004',
    changeOrigin: true,
    pathRewrite: { '^/api/agencies': '' },
  })
);

router.post(
  '/api/agencies',
  apiLimiter,
  authorize(['admin']),
  createProxyMiddleware({
    target: process.env.AGENCY_SERVICE_URL || 'http://localhost:3004',
    changeOrigin: true,
    pathRewrite: { '^/api/agencies': '' },
  })
);

router.get(
  '/api/agencies/:agencyId',
  apiLimiter,
  authorize(['admin', 'agency_admin']),
  createProxyMiddleware({
    target: process.env.AGENCY_SERVICE_URL || 'http://localhost:3004',
    changeOrigin: true,
    pathRewrite: { '^/api/agencies': '' },
  })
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
