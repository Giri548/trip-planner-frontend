import { query } from '../config/db.js';
import { parseJsonArray } from '../utils/slug.js';

const SORT_MAP = {
  popular: 'is_popular DESC, rating DESC, id DESC',
  rating_desc: 'rating DESC, review_count DESC',
  price_asc: 'price_per_day ASC',
  price_desc: 'price_per_day DESC',
  name_asc: 'name ASC',
  newest: 'created_at DESC',
};

function mapDestination(row) {
  if (!row) return null;
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    country: row.country,
    region: row.region,
    category: row.category,
    rating: Number(row.rating),
    reviewCount: Number(row.review_count || 0),
    pricePerDay: Number(row.price_per_day),
    bestTime: row.best_time || '',
    duration: row.duration || '',
    image: row.image_url || '',
    imageUrl: row.image_url || '',
    description: row.description,
    highlights: parseJsonArray(row.highlights_json),
    weather: row.weather || '',
    isPopular: Boolean(row.is_popular),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function buildFilterClauses({ search, region, category, minPrice, maxPrice, popular }) {
  const where = [];
  const params = [];

  if (search) {
    where.push('(name LIKE ? OR country LIKE ? OR description LIKE ?)');
    const like = `%${search}%`;
    params.push(like, like, like);
  }
  if (region && region !== 'All') {
    where.push('region = ?');
    params.push(region);
  }
  if (category && category !== 'All') {
    where.push('category = ?');
    params.push(category);
  }
  if (Number.isFinite(minPrice)) {
    where.push('price_per_day >= ?');
    params.push(minPrice);
  }
  if (Number.isFinite(maxPrice)) {
    where.push('price_per_day <= ?');
    params.push(maxPrice);
  }
  if (popular === true) {
    where.push('is_popular = 1');
  }

  return {
    clause: where.length ? `WHERE ${where.join(' AND ')}` : '',
    params,
  };
}

export async function listDestinations({
  search,
  region,
  category,
  minPrice,
  maxPrice,
  popular,
  sort = 'popular',
  limit = 12,
  offset = 0,
}) {
  const { clause, params } = buildFilterClauses({ search, region, category, minPrice, maxPrice, popular });
  const orderBy = SORT_MAP[sort] || SORT_MAP.popular;
  const safeLimit = Math.max(1, Math.min(100, Number.parseInt(limit, 10) || 12));
  const safeOffset = Math.max(0, Number.parseInt(offset, 10) || 0);

  const countRows = await query(`SELECT COUNT(*) AS total FROM destinations ${clause}`, params);
  const rows = await query(
    `SELECT * FROM destinations ${clause} ORDER BY ${orderBy} LIMIT ${safeLimit} OFFSET ${safeOffset}`,
    params
  );

  return {
    items: rows.map(mapDestination),
    total: Number(countRows[0]?.total || 0),
  };
}

export async function findDestinationById(id) {
  const rows = await query('SELECT * FROM destinations WHERE id = ? LIMIT 1', [id]);
  return mapDestination(rows[0]);
}

export async function findDestinationBySlug(slug) {
  const rows = await query('SELECT * FROM destinations WHERE slug = ? LIMIT 1', [slug]);
  return mapDestination(rows[0]);
}

export async function createDestination(data) {
  const result = await query(
    `INSERT INTO destinations
      (slug, name, country, region, category, rating, review_count, price_per_day, best_time, duration, image_url, description, highlights_json, weather, is_popular)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      data.slug,
      data.name,
      data.country,
      data.region,
      data.category,
      data.rating ?? 4.8,
      data.reviewCount ?? 0,
      data.pricePerDay,
      data.bestTime || null,
      data.duration || null,
      data.imageUrl || null,
      data.description,
      JSON.stringify(data.highlights || []),
      data.weather || null,
      data.isPopular ? 1 : 0,
    ]
  );
  return findDestinationById(result.insertId);
}

export async function updateDestination(id, data) {
  const result = await query(
    `UPDATE destinations SET
      slug = ?, name = ?, country = ?, region = ?, category = ?,
      price_per_day = ?, best_time = ?, duration = ?, image_url = ?,
      description = ?, highlights_json = ?, weather = ?, is_popular = ?
     WHERE id = ?`,
    [
      data.slug,
      data.name,
      data.country,
      data.region,
      data.category,
      data.pricePerDay,
      data.bestTime || null,
      data.duration || null,
      data.imageUrl || null,
      data.description,
      JSON.stringify(data.highlights || []),
      data.weather || null,
      data.isPopular ? 1 : 0,
      id,
    ]
  );
  if (result.affectedRows === 0) return null;
  return findDestinationById(id);
}

export async function deleteDestination(id) {
  const result = await query('DELETE FROM destinations WHERE id = ?', [id]);
  return result.affectedRows > 0;
}

export async function refreshDestinationRating(id) {
  const rows = await query(
    `SELECT COUNT(*) AS cnt, COALESCE(AVG(rating), 0) AS avg_rating
     FROM reviews
     WHERE destination_id = ? AND status = 'Visible'`,
    [id]
  );
  const cnt = Number(rows[0]?.cnt || 0);
  const avg = cnt > 0 ? Number(Number(rows[0].avg_rating).toFixed(1)) : 4.8;
  await query('UPDATE destinations SET rating = ?, review_count = ? WHERE id = ?', [avg, cnt, id]);
  return { rating: avg, reviewCount: cnt };
}

export { mapDestination };
