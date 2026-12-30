import { query } from '../config/db.js';
import { parseJsonArray } from '../utils/slug.js';

function mapTrip(row) {
  if (!row) return null;
  const startDate = row.start_date instanceof Date ? row.start_date.toISOString().slice(0, 10) : String(row.start_date || '').slice(0, 10);
  const endDate = row.end_date instanceof Date ? row.end_date.toISOString().slice(0, 10) : String(row.end_date || '').slice(0, 10);
  return {
    id: row.id,
    userId: row.user_id,
    destinationId: row.destination_id,
    title: row.title,
    origin: row.origin || '',
    destination: row.destination_label,
    destinationLabel: row.destination_label,
    startDate,
    endDate,
    travelers: Number(row.travelers),
    estimatedBudget: Number(row.estimated_budget),
    preferences: parseJsonArray(row.preferences_json),
    status: row.status,
    notes: row.notes || '',
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export async function listTripsByUser(userId) {
  const rows = await query(
    'SELECT * FROM trips WHERE user_id = ? ORDER BY start_date ASC, created_at DESC',
    [userId]
  );
  return rows.map(mapTrip);
}

export async function findTripById(id) {
  const rows = await query('SELECT * FROM trips WHERE id = ? LIMIT 1', [id]);
  return mapTrip(rows[0]);
}

export async function createTrip(data) {
  const result = await query(
    `INSERT INTO trips
      (user_id, destination_id, title, origin, destination_label, start_date, end_date, travelers, estimated_budget, preferences_json, status, notes)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      data.userId,
      data.destinationId || null,
      data.title,
      data.origin || null,
      data.destinationLabel,
      data.startDate,
      data.endDate,
      data.travelers,
      data.estimatedBudget,
      JSON.stringify(data.preferences || []),
      data.status || 'Planned',
      data.notes || null,
    ]
  );
  return findTripById(result.insertId);
}

export async function updateTrip(id, data) {
  const result = await query(
    `UPDATE trips SET
      destination_id = ?, title = ?, origin = ?, destination_label = ?,
      start_date = ?, end_date = ?, travelers = ?, estimated_budget = ?,
      preferences_json = ?, status = ?, notes = ?
     WHERE id = ?`,
    [
      data.destinationId || null,
      data.title,
      data.origin || null,
      data.destinationLabel,
      data.startDate,
      data.endDate,
      data.travelers,
      data.estimatedBudget,
      JSON.stringify(data.preferences || []),
      data.status,
      data.notes || null,
      id,
    ]
  );
  if (result.affectedRows === 0) return null;
  return findTripById(id);
}

export async function deleteTrip(id) {
  const result = await query('DELETE FROM trips WHERE id = ?', [id]);
  return result.affectedRows > 0;
}

export { mapTrip };
