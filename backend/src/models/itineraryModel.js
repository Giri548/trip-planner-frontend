import { query } from '../config/db.js';

function mapItineraryItem(row) {
  if (!row) return null;
  return {
    id: row.id,
    tripId: row.trip_id,
    dayNumber: Number(row.day_number),
    title: row.title,
    activityTime: row.activity_time || '',
    location: row.location || '',
    estimatedCost: Number(row.estimated_cost || 0),
    notes: row.notes || '',
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export async function listItineraryByTrip(tripId) {
  const rows = await query(
    'SELECT * FROM trip_itinerary WHERE trip_id = ? ORDER BY day_number ASC, activity_time ASC, id ASC',
    [tripId]
  );
  return rows.map(mapItineraryItem);
}

export async function findItineraryItemById(id) {
  const rows = await query('SELECT * FROM trip_itinerary WHERE id = ? LIMIT 1', [id]);
  return mapItineraryItem(rows[0]);
}

export async function createItineraryItem(data) {
  const result = await query(
    `INSERT INTO trip_itinerary (trip_id, day_number, title, activity_time, location, estimated_cost, notes)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [
      data.tripId,
      data.dayNumber,
      data.title,
      data.activityTime || null,
      data.location || null,
      data.estimatedCost ?? 0,
      data.notes || null,
    ]
  );
  return findItineraryItemById(result.insertId);
}

export async function updateItineraryItem(id, data) {
  const result = await query(
    `UPDATE trip_itinerary SET
      day_number = ?, title = ?, activity_time = ?, location = ?, estimated_cost = ?, notes = ?
     WHERE id = ?`,
    [
      data.dayNumber,
      data.title,
      data.activityTime || null,
      data.location || null,
      data.estimatedCost ?? 0,
      data.notes || null,
      id,
    ]
  );
  if (result.affectedRows === 0) return null;
  return findItineraryItemById(id);
}

export async function deleteItineraryItem(id) {
  const result = await query('DELETE FROM trip_itinerary WHERE id = ?', [id]);
  return result.affectedRows > 0;
}

export { mapItineraryItem };
