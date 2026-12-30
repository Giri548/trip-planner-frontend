import { query } from '../config/db.js';

function mapLog(row) {
  if (!row) return null;
  return {
    id: row.id,
    adminUserId: row.admin_user_id,
    adminName: row.admin_name || undefined,
    adminEmail: row.admin_email || undefined,
    action: row.action,
    targetType: row.target_type,
    targetId: row.target_id,
    details: row.details || '',
    createdAt: row.created_at,
  };
}

export async function logAdminActivity({ adminUserId, action, targetType, targetId = null, details = '' }) {
  await query(
    `INSERT INTO admin_activity_logs (admin_user_id, action, target_type, target_id, details)
     VALUES (?, ?, ?, ?, ?)`,
    [adminUserId || null, action, targetType, targetId, details]
  );
}

export async function listAdminActivityLogs({ limit = 50, offset = 0 } = {}) {
  const safeLimit = Math.max(1, Math.min(100, Number.parseInt(limit, 10) || 50));
  const safeOffset = Math.max(0, Number.parseInt(offset, 10) || 0);

  const countRows = await query('SELECT COUNT(*) AS total FROM admin_activity_logs');
  const rows = await query(
    `SELECT l.*, u.name AS admin_name, u.email AS admin_email
     FROM admin_activity_logs l
     LEFT JOIN users u ON u.id = l.admin_user_id
     ORDER BY l.created_at DESC, l.id DESC
     LIMIT ${safeLimit} OFFSET ${safeOffset}`
  );
  return {
    items: rows.map(mapLog),
    total: Number(countRows[0]?.total || 0),
  };
}
