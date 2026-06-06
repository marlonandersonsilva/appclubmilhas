import { Request, Response, NextFunction } from 'express';
import pino from 'pino';
import { v4 as uuidv4 } from 'uuid';

const logger = pino();

export interface LoggedRequest extends Request {
  requestId?: string;
  startTime?: number;
}

export const requestLogger = (req: LoggedRequest, res: Response, next: NextFunction) => {
  req.requestId = req.headers['x-request-id'] as string || uuidv4();
  req.startTime = Date.now();

  res.setHeader('x-request-id', req.requestId);

  const originalSend = res.send;

  res.send = function (data: any) {
    const duration = Date.now() - (req.startTime || 0);

    logger.info({
      requestId: req.requestId,
      method: req.method,
      path: req.path,
      status: res.statusCode,
      duration,
      ip: req.ip,
      userAgent: req.headers['user-agent'],
      userId: (req as any).user?.sub,
      agencyId: (req as any).user?.agencyId,
    });

    res.send = originalSend;
    return originalSend.call(this, data);
  };

  next();
};

export const errorLogger = (err: any, req: LoggedRequest, res: Response, next: NextFunction) => {
  logger.error({
    requestId: req.requestId,
    error: err.message,
    stack: err.stack,
    method: req.method,
    path: req.path,
  });

  next(err);
};

export const getLogger = () => logger;
