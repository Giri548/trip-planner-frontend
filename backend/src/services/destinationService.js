import * as destinationModel from '../models/destinationModel.js';
import { AppError } from '../utils/AppError.js';
import { buildPaginationMeta, parsePagination } from '../utils/pagination.js';
import { toSlug } from '../utils/slug.js';

function parseOptionalNumber(value) {
  if (value === undefined || value === null || value === '') return undefined;
  const num = Number(value);
  return Number.isFinite(num) && num >= 0 ? num : undefined;
}

export function createDestinationService(repo = destinationModel) {
  return {
    async list(queryParams = {}) {
      const { page, limit, offset } = parsePagination(queryParams);
      const minPrice = parseOptionalNumber(queryParams.minPrice);
      const maxPrice = parseOptionalNumber(queryParams.maxPrice);

      if (minPrice !== undefined && maxPrice !== undefined && minPrice > maxPrice) {
        throw new AppError('minPrice cannot be greater than maxPrice.', 400);
      }

      const { items, total } = await repo.listDestinations({
        search: queryParams.search?.trim() || '',
        region: queryParams.region?.trim() || '',
        category: queryParams.category?.trim() || '',
        minPrice,
        maxPrice,
        popular: queryParams.popular === 'true' || queryParams.popular === true,
        sort: queryParams.sort || 'popular',
        limit,
        offset,
      });

      return {
        items,
        pagination: buildPaginationMeta(total, page, limit),
      };
    },

    async getById(id) {
      const destination = await repo.findDestinationById(id);
      if (!destination) {
        throw new AppError('Destination not found.', 404);
      }
      return destination;
    },

    async create(payload) {
      const slug = toSlug(payload.slug || `${payload.name}-${payload.country}`);
      if (!slug) {
        throw new AppError('Unable to generate a valid destination slug.', 400);
      }
      const existing = await repo.findDestinationBySlug(slug);
      if (existing) {
        throw new AppError('A destination with this slug already exists.', 409);
      }
      return repo.createDestination({
        ...payload,
        slug,
        highlights: Array.isArray(payload.highlights) ? payload.highlights : [],
      });
    },

    async update(id, payload) {
      const current = await repo.findDestinationById(id);
      if (!current) {
        throw new AppError('Destination not found.', 404);
      }
      const nextName = payload.name ?? current.name;
      const nextCountry = payload.country ?? current.country;
      const slug = payload.slug
        ? toSlug(payload.slug)
        : current.slug || toSlug(`${nextName}-${nextCountry}`);

      const updated = await repo.updateDestination(id, {
        slug,
        name: nextName,
        country: nextCountry,
        region: payload.region ?? current.region,
        category: payload.category ?? current.category,
        pricePerDay: payload.pricePerDay ?? current.pricePerDay,
        bestTime: payload.bestTime ?? current.bestTime,
        duration: payload.duration ?? current.duration,
        imageUrl: payload.imageUrl ?? payload.image ?? current.imageUrl,
        description: payload.description ?? current.description,
        highlights: Array.isArray(payload.highlights) ? payload.highlights : current.highlights,
        weather: payload.weather ?? current.weather,
        isPopular: payload.isPopular ?? current.isPopular,
      });

      if (!updated) {
        throw new AppError('Destination not found.', 404);
      }
      return updated;
    },

    async remove(id) {
      const deleted = await repo.deleteDestination(id);
      if (!deleted) {
        throw new AppError('Destination not found.', 404);
      }
      return true;
    },
  };
}

export const destinationService = createDestinationService();
