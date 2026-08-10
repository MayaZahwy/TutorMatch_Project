import pool from '../db/pool.js';
import { AppError } from '../utils/AppError.js';
import { publicUser } from '../utils/userMapper.js';

export async function listUsers({ role, q } = {}) {
  const values = [];
  const where = [];

  if (role) {
    values.push(role);
    where.push(`role = $${values.length}`);
  }
  if (q) {
    values.push(`%${q}%`);
    where.push(`(name ILIKE $${values.length} OR email ILIKE $${values.length})`);
  }

  const sql = `
    SELECT id, name, email, role, is_active, created_at
    FROM users
    ${where.length ? `WHERE ${where.join(' AND ')}` : ''}
    ORDER BY created_at DESC
  `;

  const { rows } = await pool.query(sql, values);
  return rows.map(publicUser);
}

export async function updateUser(adminId, userId, { is_active, role }) {
  if (userId === adminId && is_active === false) {
    throw new AppError('You cannot deactivate your own account', 400);
  }

  const fields = [];
  const values = [];

  if (typeof is_active === 'boolean') {
    values.push(is_active);
    fields.push(`is_active = $${values.length}`);
  }
  if (role != null) {
    if (!['student', 'tutor', 'admin'].includes(role)) {
      throw new AppError('Invalid role', 400);
    }
    values.push(role);
    fields.push(`role = $${values.length}`);
  }

  if (fields.length === 0) {
    throw new AppError('No valid fields to update', 400);
  }

  values.push(userId);
  const { rows } = await pool.query(
    `UPDATE users SET ${fields.join(', ')}
     WHERE id = $${values.length}
     RETURNING id, name, email, role, is_active, created_at`,
    values
  );

  if (!rows[0]) {
    throw new AppError('User not found', 404);
  }
  return publicUser(rows[0]);
}

export async function getStats() {
  const [users, bookings, reviews, recent] = await Promise.all([
    pool.query(`SELECT role, COUNT(*)::int AS count FROM users GROUP BY role`),
    pool.query(`SELECT status, COUNT(*)::int AS count FROM bookings GROUP BY status`),
    pool.query(
      `SELECT COALESCE(ROUND(AVG(rating)::numeric, 2), 0) AS average_rating,
              COUNT(*)::int AS review_count
       FROM reviews`
    ),
    pool.query(
      `SELECT b.id, b.status, b.created_at, u.name AS student_name, tu.name AS tutor_name
       FROM bookings b
       JOIN users u ON u.id = b.student_id
       JOIN tutors t ON t.id = b.tutor_id
       JOIN users tu ON tu.id = t.user_id
       ORDER BY b.created_at DESC
       LIMIT 10`
    ),
  ]);

  return {
    users_by_role: users.rows,
    bookings_by_status: bookings.rows,
    average_rating: Number(reviews.rows[0].average_rating),
    review_count: reviews.rows[0].review_count,
    recent_bookings: recent.rows,
  };
}
