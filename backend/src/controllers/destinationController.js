import { destinationService } from '../services/destinationService.js';
import { logAdminActivity } from '../models/adminLogModel.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const listDestinations = asyncHandler(async (req, res) => {
  const result = await destinationService.list(req.query);
  res.json({ success: true, data: result.items, pagination: result.pagination });
});

export const getDestination = asyncHandler(async (req, res) => {
  const destination = await destinationService.getById(Number(req.params.id));
  res.json({ success: true, data: destination });
});

export const createDestination = asyncHandler(async (req, res) => {
  const destination = await destinationService.create(req.body);
  await logAdminActivity({
    adminUserId: req.user.id,
    action: 'CREATE_DESTINATION',
    targetType: 'destination',
    targetId: String(destination.id),
    details: `Created destination "${destination.name}"`,
  }).catch(() => {});
  res.status(201).json({ success: true, message: 'Destination created.', data: destination });
});

export const updateDestination = asyncHandler(async (req, res) => {
  const destination = await destinationService.update(Number(req.params.id), req.body);
  await logAdminActivity({
    adminUserId: req.user.id,
    action: 'UPDATE_DESTINATION',
    targetType: 'destination',
    targetId: String(destination.id),
    details: `Updated destination "${destination.name}"`,
  }).catch(() => {});
  res.json({ success: true, message: 'Destination updated.', data: destination });
});

export const deleteDestination = asyncHandler(async (req, res) => {
  const id = Number(req.params.id);
  await destinationService.remove(id);
  await logAdminActivity({
    adminUserId: req.user.id,
    action: 'DELETE_DESTINATION',
    targetType: 'destination',
    targetId: String(id),
    details: `Deleted destination #${id}`,
  }).catch(() => {});
  res.json({ success: true, message: 'Destination deleted.' });
});
