import dotenv from 'dotenv';
import pool from '../db/pool.js';
import { hashPassword } from '../utils/hash.js';

dotenv.config();

async function createAdmin() {
  const name = process.argv[2] || 'Admin';
  const email = process.argv[3] || 'admin@tutormatch.local';
  const password = process.argv[4] || 'Admin123!';

  if (!process.env.DATABASE_URL) {
    console.error('DATABASE_URL is required');
    process.exit(1);
  }

  const passwordHash = await hashPassword(password);
  const { rows } = await pool.query(
    `INSERT INTO users (name, email, password_hash, role)
     VALUES ($1, $2, $3, 'admin')
     ON CONFLICT (email) DO UPDATE
       SET password_hash = EXCLUDED.password_hash,
           role = 'admin',
           is_active = TRUE,
           name = EXCLUDED.name
     RETURNING id, name, email, role`,
    [name, email.toLowerCase(), passwordHash]
  );

  console.log('Admin ready:', rows[0]);
  console.log(`Login with email=${email} password=${password}`);
  await pool.end();
}

createAdmin().catch(async (err) => {
  console.error(err.message);
  await pool.end();
  process.exit(1);
});
