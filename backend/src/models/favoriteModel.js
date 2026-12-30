import { query } from '../config/db.js';
import { mapDestination } from './destinationModel.js';

export async function listFavoritesByUser(userId) {
  const rows = await query(
    `SELECT d.*, f.created_at AS saved_at
     FROM favorites f
     INNER JOIN destinations d ON d.id = f.destination_id
     WHERE f.user_id = ?
     ORDER BY f.created_at DESC`,
    [userId]
  );
  return rows.map((row) => ({
    ...mapDestination(row),
    savedAt: row.saved_at,
  }));
}

export async function addFavorite(userId, destinationId) {
  await query(
    'INSERT IGNORE INTO favorites (user_id, destination_id) VALUES (?, ?)',
    [userId, destinationId]
  );
  return true;
}

export async function removeFavorite(userId, destinationId) {
  const result = await query(
    'DELETE FROM favorites WHERE user_id = ? AND destination_id = ?',
    [userId, destinationId]
  );
  return result.affectedRows > 0;
}
