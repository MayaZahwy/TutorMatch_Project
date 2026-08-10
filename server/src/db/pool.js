import pg from 'pg';
import { env } from '../config/env.js';
import { AppError } from '../utils/AppError.js';

const { Pool } = pg;

const pool = env.databaseUrl
  ? new Pool({
      connectionString: env.databaseUrl,
      ssl: { rejectUnauthorized: false },
    })
  : null;

function requirePool() {
  if (!pool) {
    throw new AppError(
      'DATABASE_URL is not configured. Copy server/.env.example to server/.env and set your Supabase connection string.',
      503
    );
  }
  return pool;
}

export default {
  query: (...args) => requirePool().query(...args),
  connect: () => requirePool().connect(),
  end: async () => {
    if (pool) await pool.end();
  },
};
