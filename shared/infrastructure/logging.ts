import pino from 'pino';

const isDevelopment = process.env.NODE_ENV === 'development';
const logLevel = process.env.LOG_LEVEL || 'info';

const transport = isDevelopment
  ? {
      target: 'pino-pretty',
      options: {
        colorize: true,
        translateTime: 'SYS:standard',
        ignore: 'pid,hostname'
      }
    }
  : undefined;

export const createLogger = (serviceName: string) => {
  return pino(
    {
      level: logLevel,
      base: {
        service: serviceName,
        env: process.env.NODE_ENV,
        version: process.env.APP_VERSION || '1.0.0'
      }
    },
    transport ? pino.transport(transport) : undefined
  );
};

export const logger = createLogger('airline-miles-platform');
