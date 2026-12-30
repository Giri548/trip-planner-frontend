import { body, param } from 'express-validator';

export const reviewIdParam = [
  param('id').isInt({ min: 1 }).withMessage('Review ID must be a positive integer.'),
];

export const destinationReviewParam = [
  param('destinationId').isInt({ min: 1 }).withMessage('destinationId must be a positive integer.'),
];

export const createReviewValidator = [
  body('destinationId').isInt({ min: 1 }).withMessage('destinationId must be a positive integer.'),
  body('rating').isInt({ min: 1, max: 5 }).withMessage('rating must be between 1 and 5.'),
  body('comment').trim().isLength({ min: 5, max: 1500 }).withMessage('Comment must be 5 to 1500 characters.'),
];

export const updateReviewValidator = [
  ...reviewIdParam,
  body('rating').optional().isInt({ min: 1, max: 5 }),
  body('comment').optional().trim().isLength({ min: 5, max: 1500 }),
];
