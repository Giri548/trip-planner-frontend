import * as adminModel from '../models/adminModel.js';
import * as adminLogModel from '../models/adminLogModel.js';
import * as bookingModel from '../models/bookingModel.js';
import * as reviewModel from '../models/reviewModel.js';
import * as contactModel from '../models/contactModel.js';
import * as destinationModel from '../models/destinationModel.js';
import * as userModel from '../models/userModel.js';
import { AppError } from '../utils/AppError.js';
import { buildPaginationMeta, parsePagination } from '../utils/pagination.js';

export function createAdminService({
  admin = adminModel,
  logs = adminLogModel,
  bookings = bookingModel,
  reviews = reviewModel,
  contacts = contactModel,
  destinations = destinationModel,
  users = userModel,
} = {}) {
  return {
    async getStats() {
      return admin.getDashboardStats();
    },

    async listUsers(queryParams = {}) {
      const { page, limit, offset } = parsePagination(queryParams, { page: 1, limit: 25, maxLimit: 100 });
      const { items, total } = await admin.listUsers({
        search: queryParams.search?.trim() || '',
        role: queryParams.role?.trim() || '',
        status: queryParams.status?.trim() || '',
        limit,
        offset,
      });
      return { items, pagination: buildPaginationMeta(total, page, limit) };
    },

    async changeUserRole(targetUserId, role, actor) {
      if (Number(targetUserId) === Number(actor.id) && role !== 'ADMIN') {
        throw new AppError('Admins cannot remove their own ADMIN role.', 400);
      }
      const ok = await admin.updateUserRole(targetUserId, role);
      if (!ok) throw new AppError('User not found.', 404);
      await logs.logAdminActivity({
        adminUserId: actor.id,
        action: 'UPDATE_USER_ROLE',
        targetType: 'user',
        targetId: String(targetUserId),
        details: `Changed role to ${role}`,
      }).catch(() => {});
      return users.findById(targetUserId);
    },

    async changeUserStatus(targetUserId, status, actor) {
      if (Number(targetUserId) === Number(actor.id) && status !== 'Active') {
        throw new AppError('Admins cannot deactivate their own account.', 400);
      }
      const ok = await admin.updateUserStatus(targetUserId, status);
      if (!ok) throw new AppError('User not found.', 404);
      await logs.logAdminActivity({
        adminUserId: actor.id,
        action: 'UPDATE_USER_STATUS',
        targetType: 'user',
        targetId: String(targetUserId),
        details: `Changed status to ${status}`,
      }).catch(() => {});
      return users.findById(targetUserId);
    },

    async listBookings(queryParams = {}) {
      const { page, limit, offset } = parsePagination(queryParams, { page: 1, limit: 25, maxLimit: 100 });
      const { items, total } = await bookings.listAllBookings({
        status: queryParams.status?.trim() || '',
        limit,
        offset,
      });
      return { items, pagination: buildPaginationMeta(total, page, limit) };
    },

    async listReviews(queryParams = {}) {
      const { page, limit, offset } = parsePagination(queryParams, { page: 1, limit: 25, maxLimit: 100 });
      const { items, total } = await reviews.listAllReviews({
        status: queryParams.status?.trim() || '',
        limit,
        offset,
      });
      return { items, pagination: buildPaginationMeta(total, page, limit) };
    },

    async moderateReview(reviewId, status, actor) {
      const updated = await reviews.updateReviewStatus(reviewId, status);
      if (!updated) throw new AppError('Review not found.', 404);
      await destinations.refreshDestinationRating(updated.destinationId);
      await logs.logAdminActivity({
        adminUserId: actor.id,
        action: 'MODERATE_REVIEW',
        targetType: 'review',
        targetId: String(reviewId),
        details: `Set review #${reviewId} status to ${status}`,
      }).catch(() => {});
      return updated;
    },

    async listMessages(queryParams = {}) {
      const { page, limit, offset } = parsePagination(queryParams, { page: 1, limit: 25, maxLimit: 100 });
      const { items, total } = await contacts.listContactMessages({
        status: queryParams.status?.trim() || '',
        limit,
        offset,
      });
      return { items, pagination: buildPaginationMeta(total, page, limit) };
    },

    async resolveMessage(messageId, status, actor) {
      const updated = await contacts.updateContactMessageStatus(messageId, status);
      if (!updated) throw new AppError('Contact message not found.', 404);
      await logs.logAdminActivity({
        adminUserId: actor.id,
        action: 'UPDATE_CONTACT_STATUS',
        targetType: 'contact_message',
        targetId: String(messageId),
        details: `Set message #${messageId} status to ${status}`,
      }).catch(() => {});
      return updated;
    },

    async listLogs(queryParams = {}) {
      const { page, limit, offset } = parsePagination(queryParams, { page: 1, limit: 30, maxLimit: 100 });
      const { items, total } = await logs.listAdminActivityLogs({ limit, offset });
      return { items, pagination: buildPaginationMeta(total, page, limit) };
    },
  };
}

export const adminService = createAdminService();
