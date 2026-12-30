import { itineraryService } from '../services/itineraryService.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const listItinerary = asyncHandler(async (req, res) => {
  const items = await itineraryService.list(Number(req.params.tripId), req.user);
  res.json({ success: true, data: items });
});

export const addItineraryItem = asyncHandler(async (req, res) => {
  const item = await itineraryService.add(Number(req.params.tripId), req.body, req.user);
  res.status(201).json({ success: true, message: 'Itinerary item added.', data: item });
});

export const updateItineraryItem = asyncHandler(async (req, res) => {
  const item = await itineraryService.update(
    Number(req.params.tripId),
    Number(req.params.itemId),
    req.body,
    req.user
  );
  res.json({ success: true, message: 'Itinerary item updated.', data: item });
});

export const deleteItineraryItem = asyncHandler(async (req, res) => {
  await itineraryService.remove(Number(req.params.tripId), Number(req.params.itemId), req.user);
  res.json({ success: true, message: 'Itinerary item deleted.' });
});
