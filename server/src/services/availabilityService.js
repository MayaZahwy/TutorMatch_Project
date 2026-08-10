import pool from '../db/pool.js';
import { AppError } from '../utils/AppError.js';
import * as tutorService from './tutorService.js';

function overlaps(aStart, aEnd, bStart, bEnd) {
  return aStart < bEnd && bStart < aEnd;
}

export async function listPublicAvailability(tutorId, { from, to } = {}) {
  const values = [tutorId];
  let where = `tutor_id = $1 AND status = 'open'`;

  if (from) {
    values.push(from);
    where += ` AND slot_date >= $${values.length}`;
  }
  if (to) {
    values.push(to);
    where += ` AND slot_date <= $${values.length}`;
  }

  const { rows } = await pool.query(
    `SELECT id, tutor_id, slot_date, start_time, end_time, status
     FROM availability_slots
     WHERE ${where}
     ORDER BY slot_date ASC, start_time ASC`,
    values
  );
  return rows;
}

export async function listMyAvailability(userId) {
  const tutor = await tutorService.getTutorByUserId(userId);
  if (!tutor) {
    throw new AppError('Create a tutor profile first', 404);
  }

  const { rows } = await pool.query(
    `SELECT id, tutor_id, slot_date, start_time, end_time, status
     FROM availability_slots
     WHERE tutor_id = $1
     ORDER BY slot_date ASC, start_time ASC`,
    [tutor.id]
  );
  return rows;
}

export async function createSlot(userId, data) {
  const tutor = await tutorService.getTutorByUserId(userId);
  if (!tutor) {
    throw new AppError('Create a tutor profile first', 404);
  }

  const { slot_date, start_time, end_time } = data;
  if (!slot_date || !start_time || !end_time) {
    throw new AppError('slot_date, start_time, and end_time are required', 400);
  }
  if (String(end_time) <= String(start_time)) {
    throw new AppError('end_time must be after start_time', 400);
  }

  const { rows: existing } = await pool.query(
    `SELECT start_time, end_time FROM availability_slots
     WHERE tutor_id = $1 AND slot_date = $2 AND status IN ('open', 'booked')`,
    [tutor.id, slot_date]
  );

  for (const slot of existing) {
    if (overlaps(start_time, end_time, slot.start_time, slot.end_time)) {
      throw new AppError('Slot overlaps an existing availability window', 409);
    }
  }

  try {
    const { rows } = await pool.query(
      `INSERT INTO availability_slots (tutor_id, slot_date, start_time, end_time, status)
       VALUES ($1, $2, $3, $4, 'open')
       RETURNING id, tutor_id, slot_date, start_time, end_time, status`,
      [tutor.id, slot_date, start_time, end_time]
    );
    return rows[0];
  } catch (err) {
    if (err.code === '23505') {
      throw new AppError('Identical availability slot already exists', 409);
    }
    throw err;
  }
}

export async function updateSlot(userId, slotId, data) {
  const tutor = await tutorService.getTutorByUserId(userId);
  if (!tutor) {
    throw new AppError('Create a tutor profile first', 404);
  }

  const { rows } = await pool.query(
    `SELECT * FROM availability_slots WHERE id = $1 AND tutor_id = $2`,
    [slotId, tutor.id]
  );
  if (!rows[0]) {
    throw new AppError('Availability slot not found', 404);
  }
  if (rows[0].status === 'booked') {
    throw new AppError('Cannot edit a booked slot', 400);
  }

  const slot_date = data.slot_date || rows[0].slot_date;
  const start_time = data.start_time || rows[0].start_time;
  const end_time = data.end_time || rows[0].end_time;
  const status = data.status || rows[0].status;

  if (String(end_time) <= String(start_time)) {
    throw new AppError('end_time must be after start_time', 400);
  }
  if (!['open', 'blocked'].includes(status)) {
    throw new AppError('status must be open or blocked', 400);
  }

  const { rows: updated } = await pool.query(
    `UPDATE availability_slots
     SET slot_date = $1, start_time = $2, end_time = $3, status = $4
     WHERE id = $5
     RETURNING id, tutor_id, slot_date, start_time, end_time, status`,
    [slot_date, start_time, end_time, status, slotId]
  );
  return updated[0];
}

export async function deleteSlot(userId, slotId) {
  const tutor = await tutorService.getTutorByUserId(userId);
  if (!tutor) {
    throw new AppError('Create a tutor profile first', 404);
  }

  const { rows } = await pool.query(
    `SELECT * FROM availability_slots WHERE id = $1 AND tutor_id = $2`,
    [slotId, tutor.id]
  );
  if (!rows[0]) {
    throw new AppError('Availability slot not found', 404);
  }
  if (rows[0].status === 'booked') {
    throw new AppError('Cannot delete a booked slot', 400);
  }

  await pool.query('DELETE FROM availability_slots WHERE id = $1', [slotId]);
  return { message: 'Availability slot deleted' };
}
