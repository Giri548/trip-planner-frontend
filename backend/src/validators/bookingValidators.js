import { body, param } from 'express-validator';

export const bookingIdParam = [
  param('id').isInt({ min: 1 }).withMessage('Booking ID must be a positive integer.'),
];

export const createBookingValidator = [
  body('packageId').isInt({ min: 1 }).withMessage('packageId must be a positive integer.'),
  body('travelDate').isISO8601().withMessage('travelDate must be a valid YYYY-MM-DD date.'),
  body('guests').isInt({ min: 1, max: 20 }).withMessage('guests must be between 1 and 20.'),
];

export const updateBookingStatusValidator = [
  ...bookingIdParam,
  body('status').isIn(['Pending', 'Confirmed', 'Cancelled']).withMessage('Invalid booking status.'),
];
