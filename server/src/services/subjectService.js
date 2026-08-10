import pool from '../db/pool.js';

export async function listSubjects() {
  const { rows } = await pool.query(
    'SELECT id, name, created_at FROM subjects ORDER BY name ASC'
  );
  return rows;
}
