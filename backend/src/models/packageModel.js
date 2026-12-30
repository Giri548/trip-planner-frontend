import { query } from '../config/db.js';
import { parseJsonArray } from '../utils/slug.js';

const SORT_MAP = {
  featured: 'is_featured DESC, rating DESC, id DESC',
  rating_desc: 'rating DESC',
  price_asc: 'price ASC',
  price_desc: 'price DESC',
  newest: 'created_at DESC',
};

function mapPackage(row) {
  if (!row) return null;
  return {
    id: row.id,
    slug: row.slug,
    destinationId: row.destination_id,
    title: row.title,
    destination: row.destination_label,
    destinationLabel: row.destination_label,
    duration: row.duration,
    price: Number(row.price),
    rating: Number(row.rating),
    category: row.category,
    image: row.image_url || '',
    imageUrl: row.image_url || '',
    includes: parseJsonArray(row.includes_json),
    description: row.description,
    isFeatured: Boolean(row.is_featured),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function buildFilterClauses({ search, category, minPrice, maxPrice, featured, destinationId }) {
  const where = [];
  const params = [];

  if (search) {
    where.push('(title LIKE ? OR destination_label LIKE ? OR description LIKE ?)');
    const like = `%${search}%`;
    params.push(like, like, like);
  }
  if (category && category !== 'All') {
    where.push('category = ?');
    params.push(category);
  }
  if (Number.isFinite(destinationId)) {
    where.push('destination_id = ?');
    params.push(destinationId);
  }
  if (Number.isFinite(minPrice)) {
    where.push('price >= ?');
    params.push(minPrice);
  }
  if (Number.isFinite(maxPrice)) {
    where.push('price <= ?');
    params.push(maxPrice);
  }
  if (featured === true) {
    where.push('is_featured = 1');
  }

  return {
    clause: where.length ? `WHERE ${where.join(' AND ')}` : '',
    params,
  };
}

export async function listPackages({
  search,
  category,
  minPrice,
  maxPrice,
  featured,
  destinationId,
  sort = 'featured',
  limit = 12,
  offset = 0,
}) {
  const { clause, params } = buildFilterClauses({
    search,
    category,
    minPrice,
    maxPrice,
    featured,
    destinationId,
  });
  const orderBy = SORT_MAP[sort] || SORT_MAP.featured;
  const safeLimit = Math.max(1, Math.min(100, Number.parseInt(limit, 10) || 12));
  const safeOffset = Math.max(0, Number.parseInt(offset, 10) || 0);

  const countRows = await query(`SELECT COUNT(*) AS total FROM travel_packages ${clause}`, params);
  const rows = await query(
    `SELECT * FROM travel_packages ${clause} ORDER BY ${orderBy} LIMIT ${safeLimit} OFFSET ${safeOffset}`,
    params
  );

  return {
    items: rows.map(mapPackage),
    total: Number(countRows[0]?.total || 0),
  };
}

export async function findPackageById(id) {
  const rows = await query('SELECT * FROM travel_packages WHERE id = ? LIMIT 1', [id]);
  return mapPackage(rows[0]);
}

export async function findPackageBySlug(slug) {
  const rows = await query('SELECT * FROM travel_packages WHERE slug = ? LIMIT 1', [slug]);
  return mapPackage(rows[0]);
}

export async function createPackage(data) {
  const result = await query(
    `INSERT INTO travel_packages
      (slug, destination_id, title, destination_label, duration, price, rating, category, image_url, includes_json, description, is_featured)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      data.slug,
      data.destinationId || null,
      data.title,
      data.destinationLabel,
      data.duration,
      data.price,
      data.rating ?? 4.8,
      data.category,
      data.imageUrl || null,
      JSON.stringify(data.includes || []),
      data.description,
      data.isFeatured ? 1 : 0,
    ]
  );
  return findPackageById(result.insertId);
}

export async function updatePackage(id, data) {
  const result = await query(
    `UPDATE travel_packages SET
      slug = ?, destination_id = ?, title = ?, destination_label = ?, duration = ?,
      price = ?, category = ?, image_url = ?, includes_json = ?, description = ?, is_featured = ?
     WHERE id = ?`,
    [
      data.slug,
      data.destinationId || null,
      data.title,
      data.destinationLabel,
      data.duration,
      data.price,
      data.category,
      data.imageUrl || null,
      JSON.stringify(data.includes || []),
      data.description,
      data.isFeatured ? 1 : 0,
      id,
    ]
  );
  if (result.affectedRows === 0) return null;
  return findPackageById(id);
}

export async function deletePackage(id) {
  const result = await query('DELETE FROM travel_packages WHERE id = ?', [id]);
  return result.affectedRows > 0;
}

export { mapPackage };
