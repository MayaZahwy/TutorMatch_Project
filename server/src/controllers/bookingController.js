import * as bookingService from '../services/bookingService.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const create = asyncHandler(async (req, res) => {
  const booking = await bookingService.createBooking(req.user.id, req.body);
  res.status(201).json({ booking });
});

export const mine = asyncHandler(async (req, res) => {
  const bookings = await bookingService.listStudentBookings(req.user.id);
  res.json({ bookings });
});

export const tutorList = asyncHandler(async (req, res) => {
  const bookings = await bookingService.listTutorBookings(req.user.id);
  res.json({ bookings });
});

export const accept = asyncHandler(async (req, res) => {
  const booking = await bookingService.acceptBooking(req.user.id, req.params.id);
  res.json({ booking });
});

export const reject = asyncHandler(async (req, res) => {
  const booking = await bookingService.rejectBooking(req.user.id, req.params.id);
  res.json({ booking });
});

export const cancel = asyncHandler(async (req, res) => {
  const booking = await bookingService.cancelBooking(req.user, req.params.id);
  res.json({ booking });
});

export const complete = asyncHandler(async (req, res) => {
  const booking = await bookingService.completeBooking(req.user.id, req.params.id);
  res.json({ booking });
});
