import { query } from '../config/db.js';

function mapMessage(row) {
  if (!row) return null;
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    subject: row.subject,
    message: row.message,
    status: row.status,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export async function createContactMessage({ name, email, subject, message }) {
  const result = await query(
    'INSERT INTO contact_messages (name, email, subject, message) VALUES (?, ?, ?, ?)',
    [name, email, subject, message]
  );
  const rows = await query('SELECT * FROM contact_messages WHERE id = ? LIMIT 1', [result.insertId]);
  return mapMessage(rows[0]);
}

export async function listContactMessages({ status, limit = 50, offset = 0 } = {}) {
  const where = [];
  const params = [];
  if (status && status !== 'All') {
    where.push('status = ?');
    params.push(status);
  }
  const clause = where.length ? `WHERE ${where.join(' AND ')}` : '';
  const safeLimit = Math.max(1, Math.min(100, Number.parseInt(limit, 10) || 50));
  const safeOffset = Math.max(0, Number.parseInt(offset, 10) || 0);

  const countRows = await query(`SELECT COUNT(*) AS total FROM contact_messages ${clause}`, params);
  const rows = await query(
    `SELECT * FROM contact_messages ${clause} ORDER BY created_at DESC LIMIT ${safeLimit} OFFSET ${safeOffset}`,
    params
  );
  return {
    items: rows.map(mapMessage),
    total: Number(countRows[0]?.total || 0),
  };
}

export async function updateContactMessageStatus(id, status) {
  const result = await query('UPDATE contact_messages SET status = ? WHERE id = ?', [status, id]);
  if (result.affectedRows === 0) return null;
  const rows = await query('SELECT * FROM contact_messages WHERE id = ? LIMIT 1', [id]);
  return mapMessage(rows[0]);
}
