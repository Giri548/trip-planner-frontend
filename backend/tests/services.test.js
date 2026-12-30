import assert from 'node:assert/strict';
import test from 'node:test';
import { createAdminService } from '../src/services/adminService.js';
import { createBookingService } from '../src/services/bookingService.js';
import { createDestinationService } from '../src/services/destinationService.js';
import { createItineraryService } from '../src/services/itineraryService.js';
import { createReviewService } from '../src/services/reviewService.js';
import {
  calculateEstimatedBudget,
  calculateTripDuration,
  createTripService,
} from '../src/services/tripService.js';

test('destination service rejects minPrice > maxPrice and duplicate slugs', async () => {
  const service = createDestinationService({
    listDestinations: async () => ({ items: [], total: 0 }),
    findDestinationBySlug: async (slug) => (slug === 'goa-india' ? { id: 1 } : null),
    findDestinationById: async () => null,
  });

  await assert.rejects(
    () => service.list({ minPrice: '10000', maxPrice: '5000' }),
    (err) => err.statusCode === 400
  );

  await assert.rejects(
    () => service.create({ name: 'Goa', country: 'India', region: 'South', category: 'Beach', pricePerDay: 4000, description: 'Beaches' }),
    (err) => err.statusCode === 409
  );
});

test('trip duration and budget calculations work accurately', () => {
  assert.equal(calculateTripDuration('2026-05-01', '2026-05-04'), 4);
  assert.throws(() => calculateTripDuration('2026-05-10', '2026-05-02'), (err) => err.statusCode === 400);
  assert.equal(
    calculateEstimatedBudget({ durationDays: 4, travelers: 2, pricePerDay: 3000, itineraryCost: 1500 }),
    25500
  );
  assert.equal(
    calculateEstimatedBudget({ durationDays: 4, travelers: 2, pricePerDay: 3000, explicitBudget: 50000 }),
    50000
  );
});

test('trip service prevents cross-user private trip access', async () => {
  const trip = {
    id: 10,
    userId: 1,
    title: 'Goa Escape',
    startDate: '2026-06-01',
    endDate: '2026-06-05',
    travelers: 2,
    estimatedBudget: 32000,
    preferences: [],
    status: 'Planned',
  };
  const service = createTripService({
    trips: { findTripById: async () => trip, deleteTrip: async () => true },
    itinerary: { listItineraryByTrip: async () => [] },
    destinations: {},
  });

  await assert.rejects(
    () => service.getById(10, { id: 2, role: 'USER' }),
    (err) => err.statusCode === 403
  );

  const own = await service.getById(10, { id: 1, role: 'USER' });
  assert.equal(own.durationDays, 5);

  const adminView = await service.getById(10, { id: 99, role: 'ADMIN' });
  assert.equal(adminView.title, 'Goa Escape');
});

test('itinerary service checks ownership and trip match', async () => {
  const service = createItineraryService({
    trips: { findTripById: async () => ({ id: 10, userId: 1 }) },
    itinerary: {
      findItineraryItemById: async () => ({ id: 50, tripId: 11 }),
      deleteItineraryItem: async () => true,
    },
  });

  await assert.rejects(
    () => service.list(10, { id: 2, role: 'USER' }),
    (err) => err.statusCode === 403
  );
  await assert.rejects(
    () => service.remove(10, 50, { id: 1, role: 'USER' }),
    (err) => err.statusCode === 404
  );
});

test('booking service computes total server-side and blocks double-cancel and cross-user cancel', async () => {
  const createdPayloads = [];
  const bookings = new Map();
  const service = createBookingService({
    packages: {
      findPackageById: async (id) => (id === 3 ? { id: 3, price: 15000 } : null),
    },
    bookings: {
      createBooking: async (data) => {
        createdPayloads.push(data);
        const rec = { id: 1, ...data, isDemo: true };
        bookings.set(1, rec);
        return rec;
      },
      findBookingById: async (id) => bookings.get(id) || null,
      updateBookingStatus: async (id, status) => {
        const rec = { ...bookings.get(id), status };
        bookings.set(id, rec);
        return rec;
      },
    },
  });

  const booking = await service.create({ packageId: 3, travelDate: '2026-07-01', guests: 3 }, { id: 7, role: 'USER' });
  assert.equal(booking.totalAmount, 45000);
  assert.match(booking.bookingRef, /^TRP-\d{4}-[A-F0-9]{6}$/);

  await assert.rejects(
    () => service.cancel(1, { id: 8, role: 'USER' }),
    (err) => err.statusCode === 403
  );

  const cancelled = await service.cancel(1, { id: 7, role: 'USER' });
  assert.equal(cancelled.status, 'Cancelled');

  await assert.rejects(
    () => service.cancel(1, { id: 7, role: 'USER' }),
    (err) => err.statusCode === 409
  );
});

test('review service enforces ownership and refreshes destination rating', async () => {
  let refreshed = 0;
  const service = createReviewService({
    destinations: {
      findDestinationById: async () => ({ id: 4, rating: 4.5 }),
      refreshDestinationRating: async () => { refreshed += 1; },
    },
    reviews: {
      findReviewByUserAndDestination: async () => null,
      createReview: async (payload) => ({ id: 9, ...payload }),
      findReviewById: async () => ({ id: 9, userId: 1, destinationId: 4, rating: 5, comment: 'Awesome!' }),
      updateReview: async (_id, data) => ({ id: 9, userId: 1, destinationId: 4, ...data }),
      deleteReview: async () => true,
    },
  });

  await service.create({ destinationId: 4, rating: 5, comment: 'Amazing trip!' }, { id: 1, role: 'USER' });
  assert.equal(refreshed, 1);

  await assert.rejects(
    () => service.update(9, { comment: 'Hijacked' }, { id: 2, role: 'USER' }),
    (err) => err.statusCode === 403
  );

  await service.remove(9, { id: 1, role: 'USER' });
  assert.equal(refreshed, 2);
});

test('admin service blocks self-demotion and self-deactivation', async () => {
  const service = createAdminService({
    admin: {},
    logs: { logAdminActivity: async () => {} },
    users: {},
  });

  await assert.rejects(
    () => service.changeUserRole(1, 'USER', { id: 1, role: 'ADMIN' }),
    (err) => err.statusCode === 400
  );
  await assert.rejects(
    () => service.changeUserStatus(1, 'Inactive', { id: 1, role: 'ADMIN' }),
    (err) => err.statusCode === 400
  );
});
