import { AppError } from '../utils/AppError.js';

export function notFoundHandler(req, _res, next) {
  next(new AppError(`Route not found: ${req.method} ${req.originalUrl}`, 404));
}

export function errorHandler(err, _req, res, _next) {
  if (err?.code === 'ER_DUP_ENTRY') {
    return res.status(409).json({
      success: false,
      message: 'A record with the provided unique value already exists.',
    });
  }

  if (err?.code === 'ER_NO_REFERENCED_ROW_2' || err?.code === 'ER_ROW_IS_REFERENCED_2') {
    return res.status(400).json({
      success: false,
      message: 'Invalid relational reference.',
    });
  }

  const statusCode = Number.isInteger(err?.statusCode) ? err.statusCode : 500;
  const isSafe = err?.isOperational || statusCode < 500;
  const message = isSafe ? err.message : 'An unexpected server error occurred.';

  const payload = {
    success: false,
    message,
  };
  if (isSafe && err?.details) {
    payload.errors = err.details;
  }

  return res.status(statusCode).json(payload);
}
