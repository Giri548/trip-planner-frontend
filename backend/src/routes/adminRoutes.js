import { Router } from 'express';
import {
  getStats,
  listBookings,
  listLogs,
  listMessages,
  listReviews,
  listUsers,
  moderateReview,
  updateMessageStatus,
  updateUserRole,
  updateUserStatus,
} from '../controllers/adminController.js';
import { authenticate, requireAdmin } from '../middleware/auth.js';
import { handleValidationErrors } from '../middleware/validate.js';
import {
  moderateReviewValidator,
  updateUserRoleValidator,
  updateUserStatusValidator,
} from '../validators/adminValidators.js';
import { updateContactStatusValidator } from '../validators/contactValidators.js';

const router = Router();

router.use(authenticate, requireAdmin);

router.get('/stats', getStats);
router.get('/users', listUsers);
router.patch('/users/:id/role', updateUserRoleValidator, handleValidationErrors, updateUserRole);
router.patch('/users/:id/status', updateUserStatusValidator, handleValidationErrors, updateUserStatus);
router.get('/bookings', listBookings);
router.get('/reviews', listReviews);
router.patch('/reviews/:id/status', moderateReviewValidator, handleValidationErrors, moderateReview);
router.get('/messages', listMessages);
router.patch('/messages/:id/status', updateContactStatusValidator, handleValidationErrors, updateMessageStatus);
router.get('/logs', listLogs);

export default router;
