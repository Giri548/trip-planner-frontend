import { body } from 'express-validator';

export const registerValidator = [
  body('name').trim().isLength({ min: 2, max: 120 }).withMessage('Name must be between 2 and 120 characters.'),
  body('email').trim().isEmail().withMessage('Valid email address is required.').normalizeEmail(),
  body('password').isLength({ min: 8, max: 100 }).withMessage('Password must be at least 8 characters.'),
];

export const loginValidator = [
  body('email').trim().isEmail().withMessage('Valid email address is required.').normalizeEmail(),
  body('password').notEmpty().withMessage('Password is required.'),
];

export const updateProfileValidator = [
  body('name').optional().trim().isLength({ min: 2, max: 120 }).withMessage('Name must be between 2 and 120 characters.'),
  body('phone').optional().trim().isLength({ max: 40 }),
  body('location').optional().trim().isLength({ max: 150 }),
  body('bio').optional().trim().isLength({ max: 1000 }),
  body('avatarUrl').optional().trim().isLength({ max: 500 }),
];

export const changePasswordValidator = [
  body('currentPassword').notEmpty().withMessage('Current password is required.'),
  body('newPassword').isLength({ min: 8, max: 100 }).withMessage('New password must be at least 8 characters.'),
];
