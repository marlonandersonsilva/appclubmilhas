import express from 'express';
import { config } from 'dotenv';
import pino from 'pino';

config();

const logger = pino();
const app = express();
const PORT = process.env.PORT || 3004;

app.use(express.json());

app.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'agency-service' });
});

app.listen(PORT, () => {
  logger.info(`Agency Service listening on port ${PORT}`);
});
