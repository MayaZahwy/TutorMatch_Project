import pool from '../db/pool.js';
import { AppError } from '../utils/AppError.js';

export async function listTutorReviews(tutorId) {
  const { rows } = await pool.query(
    `SELECT r.id, r.booking_id, r.student_id, r.tutor_id, r.rating, r.comment, r.created_at,
            u.name AS student_name
     FROM reviews r
     JOIN users u ON u.id = r.student_id
     WHERE r.tutor_id = $1
     ORDER BY r.created_at DESC`,
    [tutorId]
  );
  return rows;
}

export async function createReview(studentId, { bookingId, rating, comment }) {
  if (!bookingId) {
    throw new AppError('bookingId is required', 400);
  }
  const ratingNum = Number(rating);
  if (!Number.isInteger(ratingNum) || ratingNum < 1 || ratingNum > 5) {
    throw new AppError('rating must be an integer between 1 and 5', 400);
  }

  const { rows: bookings } = await pool.query(
    `SELECT * FROM bookings WHERE id = $1`,
    [bookingId]
  );
  const booking = bookings[0];
  if (!booking) {
    throw new AppError('Booking not found', 404);
  }
  if (booking.student_id !== studentId) {
    throw new AppError('You can only review your own bookings', 403);
  }
  if (booking.status !== 'completed') {
    throw new AppError('You can only review completed lessons', 400);
  }

  try {
    const { rows } = await pool.query(
      `INSERT INTO reviews (booking_id, student_id, tutor_id, rating, comment)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, booking_id, student_id, tutor_id, rating, comment, created_at`,
      [bookingId, studentId, booking.tutor_id, ratingNum, comment != null ? String(comment) : '']
    );
    return rows[0];
  } catch (err) {
    if (err.code === '23505') {
      throw new AppError('This booking already has a review', 409);
    }
    throw err;
  }
}
