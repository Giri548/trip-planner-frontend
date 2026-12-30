import { body, param } from 'express-validator';

export const createContactValidator = [
  body('name').trim().notEmpty().isLength({ max: 120 }).withMessage('Name is required.'),
  body('email').trim().isEmail().normalizeEmail().withMessage('A valid email is required.'),
  body('subject').trim().notEmpty().isLength({ max: 200 }).withMessage('Subject is required.'),
  body('message').trim().isLength({ min: 10, max: 3000 }).withMessage('Message must be 10 to 3000 characters.'),
];

export const updateContactStatusValidator = [
  param('id').isInt({ min: 1 }).withMessage('Message ID must be a positive integer.'),
  body('status').isIn(['Open', 'Resolved']).withMessage('status must be Open or Resolved.'),
];
