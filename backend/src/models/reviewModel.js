import { query } from '../config/db.js';

function mapReview(row) {
  if (!row) return null;
  return {
    id: row.id,
    userId: row.user_id,
    userName: row.user_name || undefined,
    destinationId: row.destination_id,
    destinationName: row.destination_name || undefined,
    rating: Number(row.rating),
    comment: row.comment,
    status: row.status,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

const REVIEW_SELECT = `
  SELECT r.*, u.name AS user_name, d.name AS destination_name
  FROM reviews r
  INNER JOIN users u ON u.id = r.user_id
  INNER JOIN destinations d ON d.id = r.destination_id
`;

export async function listReviewsByDestination(destinationId, includeHidden = false) {
  const statusClause = includeHidden ? '' : "AND r.status = 'Visible'";
  const rows = await query(
    `${REVIEW_SELECT} WHERE r.destination_id = ? ${statusClause} ORDER BY r.created_at DESC`,
    [destinationId]
  );
  return rows.map(mapReview);
}

export async function listAllReviews({ status, limit = 50, offset = 0 } = {}) {
  const where = [];
  const params = [];
  if (status && status !== 'All') {
    where.push('r.status = ?');
    params.push(status);
  }
  const clause = where.length ? `WHERE ${where.join(' AND ')}` : '';
  const safeLimit = Math.max(1, Math.min(100, Number.parseInt(limit, 10) || 50));
  const safeOffset = Math.max(0, Number.parseInt(offset, 10) || 0);

  const countRows = await query(`SELECT COUNT(*) AS total FROM reviews r ${clause}`, params);
  const rows = await query(
    `${REVIEW_SELECT} ${clause} ORDER BY r.created_at DESC LIMIT ${safeLimit} OFFSET ${safeOffset}`,
    params
  );
  return {
    items: rows.map(mapReview),
    total: Number(countRows[0]?.total || 0),
  };
}

export async function findReviewById(id) {
  const rows = await query(`${REVIEW_SELECT} WHERE r.id = ? LIMIT 1`, [id]);
  return mapReview(rows[0]);
}

export async function findReviewByUserAndDestination(userId, destinationId) {
  const rows = await query(
    `${REVIEW_SELECT} WHERE r.user_id = ? AND r.destination_id = ? LIMIT 1`,
    [userId, destinationId]
  );
  return mapReview(rows[0]);
}

export async function createReview({ userId, destinationId, rating, comment }) {
  const result = await query(
    'INSERT INTO reviews (user_id, destination_id, rating, comment) VALUES (?, ?, ?, ?)',
    [userId, destinationId, rating, comment]
  );
  return findReviewById(result.insertId);
}

export async function updateReview(id, { rating, comment }) {
  const result = await query(
    'UPDATE reviews SET rating = ?, comment = ? WHERE id = ?',
    [rating, comment, id]
  );
  if (result.affectedRows === 0) return null;
  return findReviewById(id);
}

export async function updateReviewStatus(id, status) {
  const result = await query('UPDATE reviews SET status = ? WHERE id = ?', [status, id]);
  if (result.affectedRows === 0) return null;
  return findReviewById(id);
}

export async function deleteReview(id) {
  const result = await query('DELETE FROM reviews WHERE id = ?', [id]);
  return result.affectedRows > 0;
}

export { mapReview };
