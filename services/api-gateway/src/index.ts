import express from 'express';
import { config } from 'dotenv';
import pino from 'pino';
import helmet from 'helmet';
import cors from 'cors';
import { requestLogger, errorLogger } from './middleware/logging';
import router from './router';

config();

const logger = pino();
const app = express();
const PORT = process.env.PORT || 3000;

// Security middleware
app.use(helmet());
app.use(cors());

// Request/response handling
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Logging middleware
app.use(requestLogger);

// Routes
app.use(router);

// Error handling
app.use(errorLogger);
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  const status = err.status || 500;
  const message = err.message || 'Internal Server Error';

  res.status(status).json({
    error: message,
    requestId: (req as any).requestId,
  });
});

app.listen(PORT, () => {
  logger.info(`API Gateway listening on port ${PORT}`);
});
