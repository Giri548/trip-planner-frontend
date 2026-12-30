import { adminService } from '../services/adminService.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const getStats = asyncHandler(async (_req, res) => {
  const stats = await adminService.getStats();
  res.json({ success: true, data: stats });
});

export const listUsers = asyncHandler(async (req, res) => {
  const result = await adminService.listUsers(req.query);
  res.json({ success: true, data: result.items, pagination: result.pagination });
});

export const updateUserRole = asyncHandler(async (req, res) => {
  const user = await adminService.changeUserRole(Number(req.params.id), req.body.role, req.user);
  res.json({ success: true, message: 'User role updated.', data: user });
});

export const updateUserStatus = asyncHandler(async (req, res) => {
  const user = await adminService.changeUserStatus(Number(req.params.id), req.body.status, req.user);
  res.json({ success: true, message: 'User status updated.', data: user });
});

export const listBookings = asyncHandler(async (req, res) => {
  const result = await adminService.listBookings(req.query);
  res.json({ success: true, data: result.items, pagination: result.pagination });
});

export const listReviews = asyncHandler(async (req, res) => {
  const result = await adminService.listReviews(req.query);
  res.json({ success: true, data: result.items, pagination: result.pagination });
});

export const moderateReview = asyncHandler(async (req, res) => {
  const review = await adminService.moderateReview(Number(req.params.id), req.body.status, req.user);
  res.json({ success: true, message: 'Review status updated.', data: review });
});

export const listMessages = asyncHandler(async (req, res) => {
  const result = await adminService.listMessages(req.query);
  res.json({ success: true, data: result.items, pagination: result.pagination });
});

export const updateMessageStatus = asyncHandler(async (req, res) => {
  const msg = await adminService.resolveMessage(Number(req.params.id), req.body.status, req.user);
  res.json({ success: true, message: 'Contact message status updated.', data: msg });
});

export const listLogs = asyncHandler(async (req, res) => {
  const result = await adminService.listLogs(req.query);
  res.json({ success: true, data: result.items, pagination: result.pagination });
});
