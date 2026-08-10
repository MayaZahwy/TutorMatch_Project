import pool from '../db/pool.js';
import { AppError } from '../utils/AppError.js';
import { hashPassword, comparePassword } from '../utils/hash.js';
import { signToken } from '../utils/jwt.js';
import { publicUser } from '../utils/userMapper.js';

function validateEmail(email) {
  return typeof email === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export async function register({ name, email, password, role }) {
  if (!name || !String(name).trim()) {
    throw new AppError('Name is required', 400);
  }
  if (!validateEmail(email)) {
    throw new AppError('Valid email is required', 400);
  }
  if (!password || String(password).length < 6) {
    throw new AppError('Password must be at least 6 characters', 400);
  }
  if (!['student', 'tutor'].includes(role)) {
    throw new AppError('Role must be student or tutor', 400);
  }

  const passwordHash = await hashPassword(password);

  try {
    const { rows } = await pool.query(
      `INSERT INTO users (name, email, password_hash, role)
       VALUES ($1, $2, $3, $4)
       RETURNING id, name, email, role, is_active, created_at`,
      [String(name).trim(), String(email).toLowerCase().trim(), passwordHash, role]
    );

    const user = publicUser(rows[0]);
    const token = signToken({ userId: user.id, role: user.role });
    return { user, token };
  } catch (err) {
    if (err.code === '23505') {
      throw new AppError('Email is already registered', 409);
    }
    throw err;
  }
}

export async function login({ email, password }) {
  if (!email || !password) {
    throw new AppError('Email and password are required', 400);
  }

  const { rows } = await pool.query(
    'SELECT id, name, email, role, is_active, created_at, password_hash FROM users WHERE email = $1',
    [String(email).toLowerCase().trim()]
  );

  if (rows.length === 0) {
    throw new AppError('Invalid email or password', 401);
  }

  const row = rows[0];
  if (!row.is_active) {
    throw new AppError('Account is deactivated', 403);
  }

  const ok = await comparePassword(password, row.password_hash);
  if (!ok) {
    throw new AppError('Invalid email or password', 401);
  }

  const user = publicUser(row);
  const token = signToken({ userId: user.id, role: user.role });
  return { user, token };
}

export async function getMe(userId) {
  const { rows } = await pool.query(
    'SELECT id, name, email, role, is_active, created_at FROM users WHERE id = $1',
    [userId]
  );
  if (rows.length === 0) {
    throw new AppError('User not found', 404);
  }
  return publicUser(rows[0]);
}
