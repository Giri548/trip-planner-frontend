import { AppError } from '../utils/AppError.js';
import { comparePassword, hashPassword } from '../utils/password.js';
import { signAccessToken } from '../utils/jwt.js';
import * as userModel from '../models/userModel.js';

export function createAuthService(repo = userModel) {
  return {
    async register({ name, email, password }) {
      const normalizedEmail = email.trim().toLowerCase();
      const existing = await repo.findByEmail(normalizedEmail);
      if (existing) {
        throw new AppError('An account with this email already exists.', 409);
      }

      const passwordHash = await hashPassword(password);
      const userId = await repo.createUserWithProfile({
        name: name.trim(),
        email: normalizedEmail,
        passwordHash,
      });

      const created = await repo.findById(userId);
      const user = repo.sanitizeUser(created);
      const token = signAccessToken({ sub: user.id, email: user.email, role: user.role });
      return { token, user };
    },

    async login({ email, password }) {
      const normalizedEmail = email.trim().toLowerCase();
      const found = await repo.findByEmail(normalizedEmail);
      if (!found) {
        throw new AppError('Invalid email or password.', 401);
      }
      if (found.status === 'Inactive') {
        throw new AppError('This account has been deactivated.', 403);
      }

      const matches = await comparePassword(password, found.password_hash);
      if (!matches) {
        throw new AppError('Invalid email or password.', 401);
      }

      const user = repo.sanitizeUser(found);
      const token = signAccessToken({ sub: user.id, email: user.email, role: user.role });
      return { token, user };
    },

    async getProfile(userId) {
      const found = await repo.findById(userId);
      if (!found) throw new AppError('User not found.', 404);
      return repo.sanitizeUser(found);
    },

    async updateProfile(userId, payload) {
      const found = await repo.findById(userId);
      if (!found) throw new AppError('User not found.', 404);
      await repo.updateProfile(userId, {
        name: payload.name !== undefined ? payload.name.trim() : undefined,
        phone: payload.phone !== undefined ? payload.phone.trim() : undefined,
        location: payload.location !== undefined ? payload.location.trim() : undefined,
        bio: payload.bio !== undefined ? payload.bio.trim() : undefined,
        avatarUrl: payload.avatarUrl !== undefined ? payload.avatarUrl.trim() : undefined,
      });
      return repo.sanitizeUser(await repo.findById(userId));
    },

    async changePassword(userId, { currentPassword, newPassword }) {
      const hash = await repo.findPasswordHashById(userId);
      if (!hash) throw new AppError('User not found.', 404);
      const matches = await comparePassword(currentPassword, hash);
      if (!matches) throw new AppError('Current password is incorrect.', 400);
      const newHash = await hashPassword(newPassword);
      await repo.updatePasswordHash(userId, newHash);
    },
  };
}

export const authService = createAuthService();
