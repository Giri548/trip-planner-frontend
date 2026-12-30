import { body, param, query } from 'express-validator';

export const destinationIdParam = [
  param('id').isInt({ min: 1 }).withMessage('Destination ID must be a positive integer.'),
];

export const listDestinationsValidator = [
  query('page').optional().isInt({ min: 1 }).withMessage('page must be a positive integer.'),
  query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('limit must be between 1 and 100.'),
  query('minPrice').optional().isFloat({ min: 0 }).withMessage('minPrice must be non-negative.'),
  query('maxPrice').optional().isFloat({ min: 0 }).withMessage('maxPrice must be non-negative.'),
  query('sort')
    .optional()
    .isIn(['popular', 'rating_desc', 'price_asc', 'price_desc', 'name_asc', 'newest'])
    .withMessage('Invalid sort value.'),
];

export const createDestinationValidator = [
  body('name').trim().notEmpty().isLength({ max: 140 }).withMessage('Name is required (max 140 chars).'),
  body('country').trim().notEmpty().isLength({ max: 100 }).withMessage('Country is required (max 100 chars).'),
  body('region').trim().notEmpty().isLength({ max: 80 }).withMessage('Region is required (max 80 chars).'),
  body('category').trim().notEmpty().isLength({ max: 80 }).withMessage('Category is required (max 80 chars).'),
  body('pricePerDay').isInt({ min: 0 }).withMessage('pricePerDay must be a non-negative integer.'),
  body('description').trim().notEmpty().withMessage('Description is required.'),
  body('bestTime').optional().trim().isLength({ max: 120 }),
  body('duration').optional().trim().isLength({ max: 60 }),
  body('weather').optional().trim().isLength({ max: 80 }),
  body('imageUrl').optional().trim().isURL({ require_protocol: true }).withMessage('imageUrl must be a valid URL.'),
  body('highlights').optional().isArray().withMessage('highlights must be an array.'),
  body('isPopular').optional().isBoolean().withMessage('isPopular must be a boolean.'),
];

export const updateDestinationValidator = [
  ...destinationIdParam,
  body('name').optional().trim().notEmpty().isLength({ max: 140 }),
  body('country').optional().trim().notEmpty().isLength({ max: 100 }),
  body('region').optional().trim().notEmpty().isLength({ max: 80 }),
  body('category').optional().trim().notEmpty().isLength({ max: 80 }),
  body('pricePerDay').optional().isInt({ min: 0 }),
  body('description').optional().trim().notEmpty(),
  body('imageUrl').optional().trim().isURL({ require_protocol: true }),
  body('highlights').optional().isArray(),
  body('isPopular').optional().isBoolean(),
];
