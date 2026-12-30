import { query } from '../config/db.js';
import { sanitizeUser } from './userModel.js';

export async function getDashboardStats() {
  const [[users], [destinations], [packages], [trips], [bookings], [revenue], [messages], [reviews]] =
    await Promise.all([
      query('SELECT COUNT(*) AS count FROM users'),
      query('SELECT COUNT(*) AS count FROM destinations'),
      query('SELECT COUNT(*) AS count FROM travel_packages'),
      query('SELECT COUNT(*) AS count FROM trips'),
      query('SELECT COUNT(*) AS count FROM bookings'),
      query("SELECT COALESCE(SUM(total_amount), 0) AS total FROM bookings WHERE status <> 'Cancelled'"),
      query("SELECT COUNT(*) AS count FROM contact_messages WHERE status = 'Open'"),
      query('SELECT COUNT(*) AS count FROM reviews'),
    ]);

  return {
    totalUsers: Number(users?.count || 0),
    totalDestinations: Number(destinations?.count || 0),
    totalPackages: Number(packages?.count || 0),
    totalTrips: Number(trips?.count || 0),
    totalBookings: Number(bookings?.count || 0),
    estimatedDemoRevenue: Number(revenue?.total || 0),
    openMessages: Number(messages?.count || 0),
    totalReviews: Number(reviews?.count || 0),
  };
}

export async function listUsers({ search = '', role = '', status = '', limit = 25, offset = 0 } = {}) {
  const where = [];
  const params = [];

  if (search) {
    where.push('(u.name LIKE ? OR u.email LIKE ?)');
    const like = `%${search}%`;
    params.push(like, like);
  }
  if (role && role !== 'All') {
    where.push('u.role = ?');
    params.push(role);
  }
  if (status && status !== 'All') {
    where.push('u.status = ?');
    params.push(status);
  }
  const clause = where.length ? `WHERE ${where.join(' AND ')}` : '';
  const safeLimit = Math.max(1, Math.min(100, Number.parseInt(limit, 10) || 25));
  const safeOffset = Math.max(0, Number.parseInt(offset, 10) || 0);

  const countRows = await query(`SELECT COUNT(*) AS total FROM users u ${clause}`, params);
  const rows = await query(
    `SELECT u.id, u.name, u.email, u.role, u.status, u.created_at, u.updated_at,
            p.phone, p.location, p.bio, p.avatar_url, p.preferred_currency
     FROM users u
     LEFT JOIN user_profiles p ON p.user_id = u.id
     ${clause}
     ORDER BY u.created_at DESC
     LIMIT ${safeLimit} OFFSET ${safeOffset}`,
    params
  );

  return {
    items: rows.map(sanitizeUser),
    total: Number(countRows[0]?.total || 0),
  };
}

export async function updateUserRole(userId, role) {
  const result = await query('UPDATE users SET role = ? WHERE id = ?', [role, userId]);
  return result.affectedRows > 0;
}

export async function updateUserStatus(userId, status) {
  const result = await query('UPDATE users SET status = ? WHERE id = ?', [status, userId]);
  return result.affectedRows > 0;
}
