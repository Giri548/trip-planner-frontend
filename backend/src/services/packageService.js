import * as packageModel from '../models/packageModel.js';
import { AppError } from '../utils/AppError.js';
import { buildPaginationMeta, parsePagination } from '../utils/pagination.js';
import { toSlug } from '../utils/slug.js';

function parseOptionalNumber(value) {
  if (value === undefined || value === null || value === '') return undefined;
  const num = Number(value);
  return Number.isFinite(num) && num >= 0 ? num : undefined;
}

export function createPackageService(repo = packageModel) {
  return {
    async list(queryParams = {}) {
      const { page, limit, offset } = parsePagination(queryParams);
      const minPrice = parseOptionalNumber(queryParams.minPrice);
      const maxPrice = parseOptionalNumber(queryParams.maxPrice);

      if (minPrice !== undefined && maxPrice !== undefined && minPrice > maxPrice) {
        throw new AppError('minPrice cannot be greater than maxPrice.', 400);
      }

      const { items, total } = await repo.listPackages({
        search: queryParams.search?.trim() || '',
        category: queryParams.category?.trim() || '',
        minPrice,
        maxPrice,
        featured: queryParams.featured === 'true' || queryParams.featured === true,
        destinationId: parseOptionalNumber(queryParams.destinationId),
        sort: queryParams.sort || 'featured',
        limit,
        offset,
      });

      return {
        items,
        pagination: buildPaginationMeta(total, page, limit),
      };
    },

    async getById(id) {
      const pkg = await repo.findPackageById(id);
      if (!pkg) {
        throw new AppError('Travel package not found.', 404);
      }
      return pkg;
    },

    async create(payload) {
      const slug = toSlug(payload.slug || payload.title);
      if (!slug) {
        throw new AppError('Unable to generate a valid package slug.', 400);
      }
      const existing = await repo.findPackageBySlug(slug);
      if (existing) {
        throw new AppError('A package with this slug already exists.', 409);
      }
      return repo.createPackage({
        ...payload,
        slug,
        destinationLabel: payload.destinationLabel || payload.destination,
        includes: Array.isArray(payload.includes) ? payload.includes : [],
      });
    },

    async update(id, payload) {
      const current = await repo.findPackageById(id);
      if (!current) {
        throw new AppError('Travel package not found.', 404);
      }
      const nextTitle = payload.title ?? current.title;
      const updated = await repo.updatePackage(id, {
        slug: payload.slug ? toSlug(payload.slug) : current.slug || toSlug(nextTitle),
        destinationId: payload.destinationId !== undefined ? payload.destinationId : current.destinationId,
        title: nextTitle,
        destinationLabel: payload.destinationLabel ?? payload.destination ?? current.destinationLabel,
        duration: payload.duration ?? current.duration,
        price: payload.price ?? current.price,
        category: payload.category ?? current.category,
        imageUrl: payload.imageUrl ?? payload.image ?? current.imageUrl,
        includes: Array.isArray(payload.includes) ? payload.includes : current.includes,
        description: payload.description ?? current.description,
        isFeatured: payload.isFeatured ?? current.isFeatured,
      });
      if (!updated) {
        throw new AppError('Travel package not found.', 404);
      }
      return updated;
    },

    async remove(id) {
      const deleted = await repo.deletePackage(id);
      if (!deleted) {
        throw new AppError('Travel package not found.', 404);
      }
      return true;
    },
  };
}

export const packageService = createPackageService();
