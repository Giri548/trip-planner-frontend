import { body, param } from 'express-validator';

const STATUSES = ['Planned', 'Upcoming', 'Completed', 'Cancelled'];

export const tripIdParam = [
  param('id').isInt({ min: 1 }).withMessage('Trip ID must be a positive integer.'),
];

export const createTripValidator = [
  body('title').trim().notEmpty().isLength({ max: 180 }).withMessage('Trip title is required.'),
  body('destinationLabel').optional().trim().notEmpty().isLength({ max: 160 }),
  body('destination').optional().trim().notEmpty().isLength({ max: 160 }),
  body('origin').optional().trim().isLength({ max: 120 }),
  body('destinationId').optional({ nullable: true }).isInt({ min: 1 }),
  body('startDate').isISO8601().withMessage('startDate must be a valid YYYY-MM-DD date.'),
  body('endDate').isISO8601().withMessage('endDate must be a valid YYYY-MM-DD date.'),
  body('travelers').optional().isInt({ min: 1, max: 50 }).withMessage('travelers must be between 1 and 50.'),
  body('estimatedBudget').optional().isFloat({ min: 0 }).withMessage('estimatedBudget must be non-negative.'),
  body('preferences').optional().isArray(),
  body('status').optional().isIn(STATUSES),
  body('notes').optional().isString().isLength({ max: 2000 }),
  body().custom((value) => {
    if (!value.destinationLabel && !value.destination) {
      throw new Error('destinationLabel or destination is required.');
    }
    return true;
  }),
];

export const updateTripValidator = [
  ...tripIdParam,
  body('title').optional().trim().notEmpty().isLength({ max: 180 }),
  body('destinationLabel').optional().trim().notEmpty().isLength({ max: 160 }),
  body('destination').optional().trim().notEmpty().isLength({ max: 160 }),
  body('origin').optional().trim().isLength({ max: 120 }),
  body('destinationId').optional({ nullable: true }).isInt({ min: 1 }),
  body('startDate').optional().isISO8601(),
  body('endDate').optional().isISO8601(),
  body('travelers').optional().isInt({ min: 1, max: 50 }),
  body('estimatedBudget').optional().isFloat({ min: 0 }),
  body('preferences').optional().isArray(),
  body('status').optional().isIn(STATUSES),
  body('notes').optional().isString().isLength({ max: 2000 }),
];
