import { body, param } from 'express-validator';

export const tripIdNestedParam = [
  param('tripId').isInt({ min: 1 }).withMessage('tripId must be a positive integer.'),
];

export const itineraryItemParam = [
  ...tripIdNestedParam,
  param('itemId').isInt({ min: 1 }).withMessage('itemId must be a positive integer.'),
];

export const createItineraryValidator = [
  ...tripIdNestedParam,
  body('dayNumber').isInt({ min: 1, max: 365 }).withMessage('dayNumber must be between 1 and 365.'),
  body('title').trim().notEmpty().isLength({ max: 180 }).withMessage('Activity title is required.'),
  body('activityTime').optional().trim().isLength({ max: 40 }),
  body('location').optional().trim().isLength({ max: 160 }),
  body('estimatedCost').optional().isInt({ min: 0 }).withMessage('estimatedCost must be a non-negative integer.'),
  body('notes').optional().isString().isLength({ max: 1000 }),
];

export const updateItineraryValidator = [
  ...itineraryItemParam,
  body('dayNumber').optional().isInt({ min: 1, max: 365 }),
  body('title').optional().trim().notEmpty().isLength({ max: 180 }),
  body('activityTime').optional().trim().isLength({ max: 40 }),
  body('location').optional().trim().isLength({ max: 160 }),
  body('estimatedCost').optional().isInt({ min: 0 }),
  body('notes').optional().isString().isLength({ max: 1000 }),
];
