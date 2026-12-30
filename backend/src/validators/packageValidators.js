import { body, param, query } from 'express-validator';

export const packageIdParam = [
  param('id').isInt({ min: 1 }).withMessage('Package ID must be a positive integer.'),
];

export const listPackagesValidator = [
  query('page').optional().isInt({ min: 1 }),
  query('limit').optional().isInt({ min: 1, max: 100 }),
  query('minPrice').optional().isFloat({ min: 0 }),
  query('maxPrice').optional().isFloat({ min: 0 }),
  query('destinationId').optional().isInt({ min: 1 }),
  query('sort')
    .optional()
    .isIn(['featured', 'rating_desc', 'price_asc', 'price_desc', 'newest'])
    .withMessage('Invalid sort value.'),
];

export const createPackageValidator = [
  body('title').trim().notEmpty().isLength({ max: 180 }).withMessage('Title is required.'),
  body('destinationLabel').optional().trim().notEmpty().isLength({ max: 160 }),
  body('destination').optional().trim().notEmpty().isLength({ max: 160 }),
  body('duration').trim().notEmpty().isLength({ max: 80 }).withMessage('Duration is required.'),
  body('price').isInt({ min: 0 }).withMessage('Price must be a non-negative integer.'),
  body('category').trim().notEmpty().isLength({ max: 80 }).withMessage('Category is required.'),
  body('description').trim().notEmpty().withMessage('Description is required.'),
  body('destinationId').optional({ nullable: true }).isInt({ min: 1 }),
  body('imageUrl').optional().trim().isURL({ require_protocol: true }),
  body('includes').optional().isArray(),
  body('isFeatured').optional().isBoolean(),
  body().custom((value) => {
    if (!value.destinationLabel && !value.destination) {
      throw new Error('destinationLabel or destination is required.');
    }
    return true;
  }),
];

export const updatePackageValidator = [
  ...packageIdParam,
  body('title').optional().trim().notEmpty().isLength({ max: 180 }),
  body('destinationLabel').optional().trim().notEmpty().isLength({ max: 160 }),
  body('destination').optional().trim().notEmpty().isLength({ max: 160 }),
  body('duration').optional().trim().notEmpty().isLength({ max: 80 }),
  body('price').optional().isInt({ min: 0 }),
  body('category').optional().trim().notEmpty().isLength({ max: 80 }),
  body('description').optional().trim().notEmpty(),
  body('destinationId').optional({ nullable: true }).isInt({ min: 1 }),
  body('imageUrl').optional().trim().isURL({ require_protocol: true }),
  body('includes').optional().isArray(),
  body('isFeatured').optional().isBoolean(),
];
