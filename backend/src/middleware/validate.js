import { validationResult } from 'express-validator';
import { AppError } from '../utils/AppError.js';

export function handleValidationErrors(req, _res, next) {
  const result = validationResult(req);
  if (result.isEmpty()) {
    return next();
  }
  const details = result.array().map((err) => ({
    field: err.path || err.param,
    message: err.msg,
  }));
  return next(new AppError('Validation failed.', 400, details));
}
