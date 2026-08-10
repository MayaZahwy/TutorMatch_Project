import pool from '../db/pool.js';
import { AppError } from '../utils/AppError.js';
import * as tutorService from './tutorService.js';

async function getBookingById(client, bookingId) {
  const { rows } = await client.query(
    `SELECT b.*,
            u.name AS student_name,
            tu.name AS tutor_name,
            a.slot_date, a.start_time, a.end_time
     FROM bookings b
     JOIN users u ON u.id = b.student_id
     JOIN tutors t ON t.id = b.tutor_id
     JOIN users tu ON tu.id = t.user_id
     JOIN availability_slots a ON a.id = b.availability_slot_id
     WHERE b.id = $1`,
    [bookingId]
  );
  return rows[0] || null;
}

export async function createBooking(studentId, { tutorId, availabilitySlotId, notes }) {
  if (!tutorId || !availabilitySlotId) {
    throw new AppError('tutorId and availabilitySlotId are required', 400);
  }

  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const slotResult = await client.query(
      `SELECT * FROM availability_slots WHERE id = $1 FOR UPDATE`,
      [availabilitySlotId]
    );
    const slot = slotResult.rows[0];
    if (!slot) {
      throw new AppError('Availability slot not found', 404);
    }
    if (slot.tutor_id !== tutorId) {
      throw new AppError('Slot does not belong to this tutor', 400);
    }
    if (slot.status !== 'open') {
      throw new AppError('Availability slot is not open for booking', 409);
    }

    const { rows } = await client.query(
      `INSERT INTO bookings (student_id, tutor_id, availability_slot_id, status, notes)
       VALUES ($1, $2, $3, 'pending', $4)
       RETURNING id`,
      [studentId, tutorId, availabilitySlotId, notes || null]
    );

    await client.query(
      `UPDATE availability_slots SET status = 'booked' WHERE id = $1`,
      [availabilitySlotId]
    );

    await client.query('COMMIT');
    return getBookingById(pool, rows[0].id);
  } catch (err) {
    await client.query('ROLLBACK');
    if (err.code === '23505') {
      throw new AppError('This time slot is already booked', 409);
    }
    throw err;
  } finally {
    client.release();
  }
}

export async function listStudentBookings(studentId) {
  const { rows } = await pool.query(
    `SELECT b.*,
            tu.name AS tutor_name,
            a.slot_date, a.start_time, a.end_time,
            EXISTS (SELECT 1 FROM reviews r WHERE r.booking_id = b.id) AS has_review
     FROM bookings b
     JOIN tutors t ON t.id = b.tutor_id
     JOIN users tu ON tu.id = t.user_id
     JOIN availability_slots a ON a.id = b.availability_slot_id
     WHERE b.student_id = $1
     ORDER BY b.created_at DESC`,
    [studentId]
  );
  return rows;
}

export async function listTutorBookings(userId) {
  const tutor = await tutorService.getTutorByUserId(userId);
  if (!tutor) {
    throw new AppError('Create a tutor profile first', 404);
  }

  const { rows } = await pool.query(
    `SELECT b.*,
            u.name AS student_name,
            a.slot_date, a.start_time, a.end_time
     FROM bookings b
     JOIN users u ON u.id = b.student_id
     JOIN availability_slots a ON a.id = b.availability_slot_id
     WHERE b.tutor_id = $1
     ORDER BY b.created_at DESC`,
    [tutor.id]
  );
  return rows;
}

async function reopenSlot(client, slotId) {
  await client.query(
    `UPDATE availability_slots SET status = 'open' WHERE id = $1`,
    [slotId]
  );
}

export async function acceptBooking(userId, bookingId) {
  const tutor = await tutorService.getTutorByUserId(userId);
  if (!tutor) throw new AppError('Tutor profile not found', 404);

  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const booking = await getBookingById(client, bookingId);
    if (!booking || booking.tutor_id !== tutor.id) {
      throw new AppError('Booking not found', 404);
    }
    if (booking.status !== 'pending') {
      throw new AppError('Only pending bookings can be accepted', 400);
    }
    await client.query(
      `UPDATE bookings SET status = 'accepted', updated_at = NOW() WHERE id = $1`,
      [bookingId]
    );
    await client.query('COMMIT');
    return getBookingById(pool, bookingId);
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

export async function rejectBooking(userId, bookingId) {
  const tutor = await tutorService.getTutorByUserId(userId);
  if (!tutor) throw new AppError('Tutor profile not found', 404);

  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const booking = await getBookingById(client, bookingId);
    if (!booking || booking.tutor_id !== tutor.id) {
      throw new AppError('Booking not found', 404);
    }
    if (booking.status !== 'pending') {
      throw new AppError('Only pending bookings can be rejected', 400);
    }
    await client.query(
      `UPDATE bookings SET status = 'rejected', updated_at = NOW() WHERE id = $1`,
      [bookingId]
    );
    await reopenSlot(client, booking.availability_slot_id);
    await client.query('COMMIT');
    return getBookingById(pool, bookingId);
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

export async function cancelBooking(user, bookingId) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const booking = await getBookingById(client, bookingId);
    if (!booking) throw new AppError('Booking not found', 404);

    const tutor = user.role === 'tutor' ? await tutorService.getTutorByUserId(user.id) : null;
    const isStudent = booking.student_id === user.id;
    const isTutor = tutor && booking.tutor_id === tutor.id;

    if (!isStudent && !isTutor) {
      throw new AppError('Forbidden', 403);
    }
    if (!['pending', 'accepted'].includes(booking.status)) {
      throw new AppError('This booking cannot be cancelled', 400);
    }

    await client.query(
      `UPDATE bookings SET status = 'cancelled', updated_at = NOW() WHERE id = $1`,
      [bookingId]
    );
    await reopenSlot(client, booking.availability_slot_id);
    await client.query('COMMIT');
    return getBookingById(pool, bookingId);
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

export async function completeBooking(userId, bookingId) {
  const tutor = await tutorService.getTutorByUserId(userId);
  if (!tutor) throw new AppError('Tutor profile not found', 404);

  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const booking = await getBookingById(client, bookingId);
    if (!booking || booking.tutor_id !== tutor.id) {
      throw new AppError('Booking not found', 404);
    }
    if (booking.status !== 'accepted') {
      throw new AppError('Only accepted bookings can be completed', 400);
    }
    await client.query(
      `UPDATE bookings SET status = 'completed', updated_at = NOW() WHERE id = $1`,
      [bookingId]
    );
    await client.query('COMMIT');
    return getBookingById(pool, bookingId);
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}
