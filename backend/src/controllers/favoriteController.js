import { addFavorite, listFavoritesByUser, removeFavorite } from '../models/favoriteModel.js';
import { findDestinationById } from '../models/destinationModel.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const listFavorites = asyncHandler(async (req, res) => {
  const items = await listFavoritesByUser(req.user.id);
  res.json({ success: true, data: items });
});

export const saveFavorite = asyncHandler(async (req, res) => {
  const destinationId = Number(req.params.destinationId);
  const destination = await findDestinationById(destinationId);
  if (!destination) {
    throw new AppError('Destination not found.', 404);
  }
  await addFavorite(req.user.id, destinationId);
  res.status(201).json({ success: true, message: 'Destination saved to favorites.', data: destination });
});

export const deleteFavorite = asyncHandler(async (req, res) => {
  const destinationId = Number(req.params.destinationId);
  await removeFavorite(req.user.id, destinationId);
  res.json({ success: true, message: 'Destination removed from favorites.' });
});
