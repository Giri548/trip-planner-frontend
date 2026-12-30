import { Router } from 'express';
import {
  createReview,
  deleteReview,
  listDestinationReviews,
  updateReview,
} from '../controllers/reviewController.js';
import { authenticate } from '../middleware/auth.js';
import { handleValidationErrors } from '../middleware/validate.js';
import {
  createReviewValidator,
  destinationReviewParam,
  reviewIdParam,
  updateReviewValidator,
} from '../validators/reviewValidators.js';

const router = Router();

router.get('/destination/:destinationId', destinationReviewParam, handleValidationErrors, listDestinationReviews);
router.post('/', authenticate, createReviewValidator, handleValidationErrors, createReview);
router.put('/:id', authenticate, updateReviewValidator, handleValidationErrors, updateReview);
router.delete('/:id', authenticate, reviewIdParam, handleValidationErrors, deleteReview);

export default router;
