import { query, withTransaction } from '../config/db.js';

export async function findByEmail(email) {
  const rows = await query(
    `SELECT u.id, u.name, u.email, u.password_hash, u.role, u.status, u.created_at, u.updated_at,
            p.phone, p.location, p.bio, p.avatar_url, p.preferred_currency
     FROM users u
     LEFT JOIN user_profiles p ON p.user_id = u.id
     WHERE u.email = ? LIMIT 1`,
    [email]
  );
  return rows[0] || null;
}

export async function findById(id) {
  const rows = await query(
    `SELECT u.id, u.name, u.email, u.role, u.status, u.created_at, u.updated_at,
            p.phone, p.location, p.bio, p.avatar_url, p.preferred_currency
     FROM users u
     LEFT JOIN user_profiles p ON p.user_id = u.id
     WHERE u.id = ? LIMIT 1`,
    [id]
  );
  return rows[0] || null;
}

export async function findPasswordHashById(id) {
  const rows = await query('SELECT password_hash FROM users WHERE id = ? LIMIT 1', [id]);
  return rows[0]?.password_hash || null;
}

export async function createUserWithProfile({ name, email, passwordHash }) {
  return withTransaction(async (conn) => {
    const [res] = await conn.execute(
      `INSERT INTO users (name, email, password_hash, role, status) VALUES (?, ?, ?, 'USER', 'Active')`,
      [name, email, passwordHash]
    );
    const userId = res.insertId;
    await conn.execute(
      `INSERT INTO user_profiles (user_id, preferred_currency) VALUES (?, 'INR')`,
      [userId]
    );
    return userId;
  });
}

export async function updateProfile(userId, { name, phone, location, bio, avatarUrl }) {
  return withTransaction(async (conn) => {
    if (name !== undefined) {
      await conn.execute('UPDATE users SET name = ? WHERE id = ?', [name, userId]);
    }
    await conn.execute(
      `INSERT INTO user_profiles (user_id, phone, location, bio, avatar_url)
       VALUES (?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE
         phone = COALESCE(VALUES(phone), phone),
         location = COALESCE(VALUES(location), location),
         bio = COALESCE(VALUES(bio), bio),
         avatar_url = COALESCE(VALUES(avatar_url), avatar_url)`,
      [userId, phone ?? null, location ?? null, bio ?? null, avatarUrl ?? null]
    );
  });
}

export async function updatePasswordHash(userId, passwordHash) {
  await query('UPDATE users SET password_hash = ? WHERE id = ?', [passwordHash, userId]);
}

export function sanitizeUser(row) {
  if (!row) return null;
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    role: row.role,
    status: row.status,
    phone: row.phone || '',
    location: row.location || '',
    bio: row.bio || '',
    avatarUrl: row.avatar_url || '',
    preferredCurrency: row.preferred_currency || 'INR',
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}
