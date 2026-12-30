import { query, withTransaction } from '../config/db.js';

function mapBooking(row) {
  if (!row) return null;
  const travelDate = row.travel_date instanceof Date ? row.travel_date.toISOString().slice(0, 10) : String(row.travel_date || '').slice(0, 10);
  return {
    id: row.id,
    bookingRef: row.booking_ref,
    userId: row.user_id,
    userName: row.user_name || undefined,
    userEmail: row.user_email || undefined,
    packageId: row.package_id,
    packageTitle: row.package_title || undefined,
    destinationLabel: row.destination_label || undefined,
    travelDate,
    guests: Number(row.guests),
    totalAmount: Number(row.total_amount),
    status: row.status,
    isDemo: Boolean(row.is_demo),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

const BOOKING_SELECT = `
  SELECT b.*, u.name AS user_name, u.email AS user_email,
         p.title AS package_title, p.destination_label
  FROM bookings b
  INNER JOIN users u ON u.id = b.user_id
  INNER JOIN travel_packages p ON p.id = b.package_id
`;

export async function listBookingsByUser(userId) {
  const rows = await query(
    `${BOOKING_SELECT} WHERE b.user_id = ? ORDER BY b.created_at DESC`,
    [userId]
  );
  return rows.map(mapBooking);
}

export async function listAllBookings({ status, limit = 50, offset = 0 } = {}) {
  const where = [];
  const params = [];
  if (status && status !== 'All') {
    where.push('b.status = ?');
    params.push(status);
  }
  const clause = where.length ? `WHERE ${where.join(' AND ')}` : '';
  const safeLimit = Math.max(1, Math.min(100, Number.parseInt(limit, 10) || 50));
  const safeOffset = Math.max(0, Number.parseInt(offset, 10) || 0);

  const countRows = await query(`SELECT COUNT(*) AS total FROM bookings b ${clause}`, params);
  const rows = await query(
    `${BOOKING_SELECT} ${clause} ORDER BY b.created_at DESC LIMIT ${safeLimit} OFFSET ${safeOffset}`,
    params
  );
  return {
    items: rows.map(mapBooking),
    total: Number(countRows[0]?.total || 0),
  };
}

export async function findBookingById(id) {
  const rows = await query(`${BOOKING_SELECT} WHERE b.id = ? LIMIT 1`, [id]);
  return mapBooking(rows[0]);
}

export async function createBooking(data) {
  return withTransaction(async (connection) => {
    const [result] = await connection.execute(
      `INSERT INTO bookings (booking_ref, user_id, package_id, travel_date, guests, total_amount, status, is_demo)
       VALUES (?, ?, ?, ?, ?, ?, ?, 1)`,
      [
        data.bookingRef,
        data.userId,
        data.packageId,
        data.travelDate,
        data.guests,
        data.totalAmount,
        data.status || 'Confirmed',
      ]
    );
    const [rows] = await connection.execute(
      `${BOOKING_SELECT} WHERE b.id = ? LIMIT 1`,
      [result.insertId]
    );
    return mapBooking(rows[0]);
  });
}

export async function updateBookingStatus(id, status) {
  const result = await query('UPDATE bookings SET status = ? WHERE id = ?', [status, id]);
  if (result.affectedRows === 0) return null;
  return findBookingById(id);
}

export { mapBooking };
