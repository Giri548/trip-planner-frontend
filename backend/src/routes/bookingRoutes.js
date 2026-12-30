import { Router } from 'express';
import {
  adminUpdateBookingStatus,
  cancelBooking,
  createBooking,
  getBooking,
  listMyBookings,
} from '../controllers/bookingController.js';
import { authenticate, requireAdmin } from '../middleware/auth.js';
import { handleValidationErrors } from '../middleware/validate.js';
import {
  bookingIdParam,
  createBookingValidator,
  updateBookingStatusValidator,
} from '../validators/bookingValidators.js';

const router = Router();

router.use(authenticate);

router.get('/', listMyBookings);
router.get('/:id', bookingIdParam, handleValidationErrors, getBooking);
router.post('/', createBookingValidator, handleValidationErrors, createBooking);
router.patch('/:id/cancel', bookingIdParam, handleValidationErrors, cancelBooking);
router.patch('/:id/status', requireAdmin, updateBookingStatusValidator, handleValidationErrors, adminUpdateBookingStatus);

export default router;
