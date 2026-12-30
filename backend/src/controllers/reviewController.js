import { reviewService } from '../services/reviewService.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const listDestinationReviews = asyncHandler(async (req, res) => {
  const result = await reviewService.listForDestination(Number(req.params.destinationId));
  res.json({ success: true, data: result.items, meta: { averageRating: result.averageRating, reviewCount: result.reviewCount } });
});

export const createReview = asyncHandler(async (req, res) => {
  const review = await reviewService.create(req.body, req.user);
  res.status(201).json({ success: true, message: 'Review submitted.', data: review });
});

export const updateReview = asyncHandler(async (req, res) => {
  const review = await reviewService.update(Number(req.params.id), req.body, req.user);
  res.json({ success: true, message: 'Review updated.', data: review });
});

export const deleteReview = asyncHandler(async (req, res) => {
  await reviewService.remove(Number(req.params.id), req.user);
  res.json({ success: true, message: 'Review deleted.' });
});
