import { bookingService } from '../services/bookingService.js';
import { logAdminActivity } from '../models/adminLogModel.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const listMyBookings = asyncHandler(async (req, res) => {
  const bookings = await bookingService.listMine(req.user.id);
  res.json({ success: true, data: bookings });
});

export const getBooking = asyncHandler(async (req, res) => {
  const booking = await bookingService.getById(Number(req.params.id), req.user);
  res.json({ success: true, data: booking });
});

export const createBooking = asyncHandler(async (req, res) => {
  const booking = await bookingService.create(req.body, req.user);
  res.status(201).json({
    success: true,
    message: 'Demo booking confirmed. No real payment was processed.',
    data: booking,
  });
});

export const cancelBooking = asyncHandler(async (req, res) => {
  const booking = await bookingService.cancel(Number(req.params.id), req.user);
  res.json({ success: true, message: 'Booking cancelled.', data: booking });
});

export const adminUpdateBookingStatus = asyncHandler(async (req, res) => {
  const id = Number(req.params.id);
  const booking = await bookingService.updateStatus(id, req.body.status);
  await logAdminActivity({
    adminUserId: req.user.id,
    action: 'UPDATE_BOOKING_STATUS',
    targetType: 'booking',
    targetId: String(id),
    details: `Set booking #${id} status to ${req.body.status}`,
  }).catch(() => {});
  res.json({ success: true, message: 'Booking status updated.', data: booking });
});
