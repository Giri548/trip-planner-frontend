import { packageService } from '../services/packageService.js';
import { logAdminActivity } from '../models/adminLogModel.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const listPackages = asyncHandler(async (req, res) => {
  const result = await packageService.list(req.query);
  res.json({ success: true, data: result.items, pagination: result.pagination });
});

export const getPackage = asyncHandler(async (req, res) => {
  const pkg = await packageService.getById(Number(req.params.id));
  res.json({ success: true, data: pkg });
});

export const createPackage = asyncHandler(async (req, res) => {
  const pkg = await packageService.create(req.body);
  await logAdminActivity({
    adminUserId: req.user.id,
    action: 'CREATE_PACKAGE',
    targetType: 'package',
    targetId: String(pkg.id),
    details: `Created package "${pkg.title}"`,
  }).catch(() => {});
  res.status(201).json({ success: true, message: 'Package created.', data: pkg });
});

export const updatePackage = asyncHandler(async (req, res) => {
  const pkg = await packageService.update(Number(req.params.id), req.body);
  await logAdminActivity({
    adminUserId: req.user.id,
    action: 'UPDATE_PACKAGE',
    targetType: 'package',
    targetId: String(pkg.id),
    details: `Updated package "${pkg.title}"`,
  }).catch(() => {});
  res.json({ success: true, message: 'Package updated.', data: pkg });
});

export const deletePackage = asyncHandler(async (req, res) => {
  const id = Number(req.params.id);
  await packageService.remove(id);
  await logAdminActivity({
    adminUserId: req.user.id,
    action: 'DELETE_PACKAGE',
    targetType: 'package',
    targetId: String(id),
    details: `Deleted package #${id}`,
  }).catch(() => {});
  res.json({ success: true, message: 'Package deleted.' });
});
