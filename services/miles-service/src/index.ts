import express from 'express';
import { config } from 'dotenv';
import pino from 'pino';
import { Pool } from 'pg';
import { createMilesRouter } from './routes/milesRoutes';

config();

const logger = pino();
const app = express();
const PORT = process.env.PORT || 3001;

// Database connection
const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5432'),
  database: process.env.DB_NAME || 'airline_miles_db',
  user: process.env.DB_USER || 'admin',
  password: process.env.DB_PASSWORD || 'password',
});

app.use(express.json());

// Routes
app.use('/miles', createMilesRouter(pool));

app.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'miles-service' });
});

// Error handling
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  logger.error('Unhandled error:', err);
  res.status(500).json({ error: 'Internal server error' });
});

app.listen(PORT, () => {
  logger.info(`Miles Service listening on port ${PORT}`);
});
