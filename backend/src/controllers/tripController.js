import { tripService } from '../services/tripService.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const listMyTrips = asyncHandler(async (req, res) => {
  const trips = await tripService.listMine(req.user.id);
  res.json({ success: true, data: trips });
});

export const getTrip = asyncHandler(async (req, res) => {
  const trip = await tripService.getById(Number(req.params.id), req.user);
  res.json({ success: true, data: trip });
});

export const createTrip = asyncHandler(async (req, res) => {
  const trip = await tripService.create(req.body, req.user);
  res.status(201).json({ success: true, message: 'Trip created.', data: trip });
});

export const updateTrip = asyncHandler(async (req, res) => {
  const trip = await tripService.update(Number(req.params.id), req.body, req.user);
  res.json({ success: true, message: 'Trip updated.', data: trip });
});

export const deleteTrip = asyncHandler(async (req, res) => {
  await tripService.remove(Number(req.params.id), req.user);
  res.json({ success: true, message: 'Trip deleted.' });
});
