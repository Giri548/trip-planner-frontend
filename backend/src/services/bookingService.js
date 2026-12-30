import crypto from 'node:crypto';
import * as bookingModel from '../models/bookingModel.js';
import * as packageModel from '../models/packageModel.js';
import { AppError } from '../utils/AppError.js';
import { buildPaginationMeta, parsePagination } from '../utils/pagination.js';

function generateBookingRef() {
  const suffix = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `TRP-${new Date().getUTCFullYear()}-${suffix}`;
}

export function createBookingService({
  bookings = bookingModel,
  packages = packageModel,
} = {}) {
  return {
    async listMine(userId) {
      return bookings.listBookingsByUser(userId);
    },

    async listAll(queryParams = {}) {
      const { page, limit, offset } = parsePagination(queryParams, { page: 1, limit: 25, maxLimit: 100 });
      const { items, total } = await bookings.listAllBookings({
        status: queryParams.status?.trim() || '',
        limit,
        offset,
      });
      return {
        items,
        pagination: buildPaginationMeta(total, page, limit),
      };
    },

    async getById(id, currentUser) {
      const booking = await bookings.findBookingById(id);
      if (!booking) {
        throw new AppError('Booking not found.', 404);
      }
      if (currentUser.role !== 'ADMIN' && Number(booking.userId) !== Number(currentUser.id)) {
        throw new AppError('Forbidden: you do not have access to this booking.', 403);
      }
      return booking;
    },

    async create(payload, currentUser) {
      const pkg = await packages.findPackageById(Number(payload.packageId));
      if (!pkg) {
        throw new AppError('Travel package not found.', 404);
      }
      const guests = Math.max(1, Number(payload.guests) || 1);
      const totalAmount = Number(pkg.price) * guests;

      return bookings.createBooking({
        bookingRef: generateBookingRef(),
        userId: currentUser.id,
        packageId: pkg.id,
        travelDate: payload.travelDate,
        guests,
        totalAmount,
        status: 'Confirmed',
      });
    },

    async cancel(id, currentUser) {
      const booking = await bookings.findBookingById(id);
      if (!booking) {
        throw new AppError('Booking not found.', 404);
      }
      if (currentUser.role !== 'ADMIN' && Number(booking.userId) !== Number(currentUser.id)) {
        throw new AppError('Forbidden: you cannot cancel another user\'s booking.', 403);
      }
      if (booking.status === 'Cancelled') {
        throw new AppError('Booking is already cancelled.', 409);
      }
      return bookings.updateBookingStatus(id, 'Cancelled');
    },

    async updateStatus(id, status) {
      const booking = await bookings.findBookingById(id);
      if (!booking) {
        throw new AppError('Booking not found.', 404);
      }
      return bookings.updateBookingStatus(id, status);
    },
  };
}

export const bookingService = createBookingService();
