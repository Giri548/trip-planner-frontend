import * as itineraryModel from '../models/itineraryModel.js';
import * as tripModel from '../models/tripModel.js';
import { AppError } from '../utils/AppError.js';

async function ensureTripOwnership(tripId, currentUser, tripsRepo) {
  const trip = await tripsRepo.findTripById(tripId);
  if (!trip) {
    throw new AppError('Trip not found.', 404);
  }
  if (currentUser.role !== 'ADMIN' && Number(trip.userId) !== Number(currentUser.id)) {
    throw new AppError('Forbidden: you do not have access to this trip itinerary.', 403);
  }
  return trip;
}

export function createItineraryService({
  itinerary = itineraryModel,
  trips = tripModel,
} = {}) {
  return {
    async list(tripId, currentUser) {
      await ensureTripOwnership(tripId, currentUser, trips);
      return itinerary.listItineraryByTrip(tripId);
    },

    async add(tripId, payload, currentUser) {
      await ensureTripOwnership(tripId, currentUser, trips);
      return itinerary.createItineraryItem({
        tripId,
        dayNumber: Number(payload.dayNumber),
        title: payload.title,
        activityTime: payload.activityTime || '',
        location: payload.location || '',
        estimatedCost: Number(payload.estimatedCost || 0),
        notes: payload.notes || '',
      });
    },

    async update(tripId, itemId, payload, currentUser) {
      await ensureTripOwnership(tripId, currentUser, trips);
      const existing = await itinerary.findItineraryItemById(itemId);
      if (!existing || Number(existing.tripId) !== Number(tripId)) {
        throw new AppError('Itinerary item not found.', 404);
      }
      return itinerary.updateItineraryItem(itemId, {
        dayNumber: payload.dayNumber !== undefined ? Number(payload.dayNumber) : existing.dayNumber,
        title: payload.title ?? existing.title,
        activityTime: payload.activityTime ?? existing.activityTime,
        location: payload.location ?? existing.location,
        estimatedCost: payload.estimatedCost !== undefined ? Number(payload.estimatedCost) : existing.estimatedCost,
        notes: payload.notes ?? existing.notes,
      });
    },

    async remove(tripId, itemId, currentUser) {
      await ensureTripOwnership(tripId, currentUser, trips);
      const existing = await itinerary.findItineraryItemById(itemId);
      if (!existing || Number(existing.tripId) !== Number(tripId)) {
        throw new AppError('Itinerary item not found.', 404);
      }
      await itinerary.deleteItineraryItem(itemId);
      return true;
    },
  };
}

export const itineraryService = createItineraryService();
