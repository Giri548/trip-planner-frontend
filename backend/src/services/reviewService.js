import * as reviewModel from '../models/reviewModel.js';
import * as destinationModel from '../models/destinationModel.js';
import { AppError } from '../utils/AppError.js';

export function createReviewService({
  reviews = reviewModel,
  destinations = destinationModel,
} = {}) {
  return {
    async listForDestination(destinationId) {
      const dest = await destinations.findDestinationById(destinationId);
      if (!dest) {
        throw new AppError('Destination not found.', 404);
      }
      const items = await reviews.listReviewsByDestination(destinationId);
      return {
        items,
        averageRating: dest.rating,
        reviewCount: items.length,
      };
    },

    async create(payload, currentUser) {
      const destinationId = Number(payload.destinationId);
      const dest = await destinations.findDestinationById(destinationId);
      if (!dest) {
        throw new AppError('Destination not found.', 404);
      }
      const existing = await reviews.findReviewByUserAndDestination(currentUser.id, destinationId);
      if (existing) {
        throw new AppError('You have already reviewed this destination. Edit your existing review instead.', 409);
      }
      const created = await reviews.createReview({
        userId: currentUser.id,
        destinationId,
        rating: Number(payload.rating),
        comment: payload.comment.trim(),
      });
      await destinations.refreshDestinationRating(destinationId);
      return created;
    },

    async update(id, payload, currentUser) {
      const existing = await reviews.findReviewById(id);
      if (!existing) {
        throw new AppError('Review not found.', 404);
      }
      if (currentUser.role !== 'ADMIN' && Number(existing.userId) !== Number(currentUser.id)) {
        throw new AppError('Forbidden: you can only edit your own review.', 403);
      }
      const updated = await reviews.updateReview(id, {
        rating: payload.rating !== undefined ? Number(payload.rating) : existing.rating,
        comment: payload.comment !== undefined ? payload.comment.trim() : existing.comment,
      });
      await destinations.refreshDestinationRating(existing.destinationId);
      return updated;
    },

    async remove(id, currentUser) {
      const existing = await reviews.findReviewById(id);
      if (!existing) {
        throw new AppError('Review not found.', 404);
      }
      if (currentUser.role !== 'ADMIN' && Number(existing.userId) !== Number(currentUser.id)) {
        throw new AppError('Forbidden: you can only delete your own review.', 403);
      }
      await reviews.deleteReview(id);
      await destinations.refreshDestinationRating(existing.destinationId);
      return true;
    },
  };
}

export const reviewService = createReviewService();
