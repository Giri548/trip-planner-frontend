import { body, param } from 'express-validator';

export const userIdParam = [
  param('id').isInt({ min: 1 }).withMessage('User ID must be a positive integer.'),
];

export const updateUserRoleValidator = [
  ...userIdParam,
  body('role').isIn(['USER', 'ADMIN']).withMessage('role must be USER or ADMIN.'),
];

export const updateUserStatusValidator = [
  ...userIdParam,
  body('status').isIn(['Active', 'Inactive']).withMessage('status must be Active or Inactive.'),
];

export const moderateReviewValidator = [
  param('id').isInt({ min: 1 }).withMessage('Review ID must be a positive integer.'),
  body('status').isIn(['Visible', 'Hidden']).withMessage('status must be Visible or Hidden.'),
];
