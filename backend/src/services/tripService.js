import * as tripModel from '../models/tripModel.js';
import * as destinationModel from '../models/destinationModel.js';
import * as itineraryModel from '../models/itineraryModel.js';
import { AppError } from '../utils/AppError.js';

export function calculateTripDuration(startDate, endDate) {
  const start = new Date(`${String(startDate).slice(0, 10)}T00:00:00Z`);
  const end = new Date(`${String(endDate).slice(0, 10)}T00:00:00Z`);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
    throw new AppError('Invalid trip dates provided.', 400);
  }
  const diffDays = Math.round((end - start) / (1000 * 60 * 60 * 24)) + 1;
  if (diffDays < 1) {
    throw new AppError('endDate must be on or after startDate.', 400);
  }
  return diffDays;
}

export function calculateEstimatedBudget({ durationDays, travelers, pricePerDay = 0, itineraryCost = 0, explicitBudget }) {
  if (Number.isFinite(explicitBudget) && explicitBudget > 0) {
    return Math.round(explicitBudget);
  }
  const baseStayCost = Math.max(0, durationDays) * Math.max(1, travelers) * Math.max(0, pricePerDay);
  return Math.round(baseStayCost + Math.max(0, itineraryCost));
}

function enrichTrip(trip, itineraryItems = []) {
  const durationDays = calculateTripDuration(trip.startDate, trip.endDate);
  const itineraryTotalCost = itineraryItems.reduce((sum, item) => sum + Number(item.estimatedCost || 0), 0);
  return {
    ...trip,
    durationDays,
    itineraryTotalCost,
    itinerary: itineraryItems,
  };
}

function assertTripAccess(trip, currentUser) {
  if (!trip) {
    throw new AppError('Trip not found.', 404);
  }
  if (currentUser.role !== 'ADMIN' && Number(trip.userId) !== Number(currentUser.id)) {
    throw new AppError('Forbidden: you do not have access to this trip.', 403);
  }
}

export function createTripService({
  trips = tripModel,
  destinations = destinationModel,
  itinerary = itineraryModel,
} = {}) {
  return {
    async listMine(userId) {
      const items = await trips.listTripsByUser(userId);
      return items.map((trip) => ({
        ...trip,
        durationDays: calculateTripDuration(trip.startDate, trip.endDate),
      }));
    },

    async getById(id, currentUser) {
      const trip = await trips.findTripById(id);
      assertTripAccess(trip, currentUser);
      const items = await itinerary.listItineraryByTrip(trip.id);
      return enrichTrip(trip, items);
    },

    async create(payload, currentUser) {
      const durationDays = calculateTripDuration(payload.startDate, payload.endDate);
      let pricePerDay = 0;
      if (payload.destinationId) {
        const dest = await destinations.findDestinationById(payload.destinationId);
        if (!dest) {
          throw new AppError('Referenced destination not found.', 404);
        }
        pricePerDay = dest.pricePerDay;
      }

      const travelers = Number(payload.travelers) || 1;
      const estimatedBudget = calculateEstimatedBudget({
        durationDays,
        travelers,
        pricePerDay,
        explicitBudget: payload.estimatedBudget !== undefined ? Number(payload.estimatedBudget) : undefined,
      });

      const created = await trips.createTrip({
        userId: currentUser.id,
        destinationId: payload.destinationId || null,
        title: payload.title,
        origin: payload.origin || '',
        destinationLabel: payload.destinationLabel || payload.destination,
        startDate: payload.startDate,
        endDate: payload.endDate,
        travelers,
        estimatedBudget,
        preferences: Array.isArray(payload.preferences) ? payload.preferences : [],
        status: payload.status || 'Planned',
        notes: payload.notes || '',
      });

      return enrichTrip(created, []);
    },

    async update(id, payload, currentUser) {
      const current = await trips.findTripById(id);
      assertTripAccess(current, currentUser);

      const startDate = payload.startDate ?? current.startDate;
      const endDate = payload.endDate ?? current.endDate;
      const durationDays = calculateTripDuration(startDate, endDate);
      const travelers = payload.travelers !== undefined ? Number(payload.travelers) : current.travelers;
      const destinationId = payload.destinationId !== undefined ? payload.destinationId : current.destinationId;

      let pricePerDay = 0;
      if (destinationId && payload.estimatedBudget === undefined) {
        const dest = await destinations.findDestinationById(destinationId);
        pricePerDay = dest?.pricePerDay || 0;
      }

      const items = await itinerary.listItineraryByTrip(id);
      const itineraryTotalCost = items.reduce((sum, item) => sum + Number(item.estimatedCost || 0), 0);

      const estimatedBudget = payload.estimatedBudget !== undefined
        ? Math.max(0, Math.round(Number(payload.estimatedBudget)))
        : current.estimatedBudget || calculateEstimatedBudget({
            durationDays,
            travelers,
            pricePerDay,
            itineraryCost: itineraryTotalCost,
          });

      const updated = await trips.updateTrip(id, {
        destinationId,
        title: payload.title ?? current.title,
        origin: payload.origin ?? current.origin,
        destinationLabel: payload.destinationLabel ?? payload.destination ?? current.destinationLabel,
        startDate,
        endDate,
        travelers,
        estimatedBudget,
        preferences: Array.isArray(payload.preferences) ? payload.preferences : current.preferences,
        status: payload.status ?? current.status,
        notes: payload.notes ?? current.notes,
      });

      return enrichTrip(updated, items);
    },

    async remove(id, currentUser) {
      const current = await trips.findTripById(id);
      assertTripAccess(current, currentUser);
      await trips.deleteTrip(id);
      return true;
    },
  };
}

export const tripService = createTripService();
