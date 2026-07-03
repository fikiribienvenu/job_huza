import { Request, Response, NextFunction } from 'express';
import { ApiError, errorResponse } from '../utils/responseHelper';
import logger from '../utils/logger';

export function errorHandler(
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction
) {
  logger.error(err.message, { stack: err.stack });

  if (err instanceof ApiError) {
    return res.status(err.statusCode).json(errorResponse(err.message, err.statusCode));
  }

  // Mongoose duplicate key
  if ((err as any).code === 11000) {
    const field = Object.keys((err as any).keyValue || {})[0];
    return res.status(409).json(errorResponse(`${field} already exists`, 409));
  }

  // Mongoose validation error
  if (err.name === 'ValidationError') {
    const messages = Object.values((err as any).errors).map((e: any) => e.message);
    return res.status(400).json(errorResponse(messages.join(', '), 400));
  }

  return res.status(500).json(errorResponse('Internal server error', 500));
}
