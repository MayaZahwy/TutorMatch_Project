import * as tutorService from '../services/tutorService.js';
import * as availabilityService from '../services/availabilityService.js';
import * as reviewService from '../services/reviewService.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const search = asyncHandler(async (req, res) => {
  const tutors = await tutorService.searchTutors(req.query);
  res.json({ tutors });
});

export const getById = asyncHandler(async (req, res) => {
  const tutor = await tutorService.getTutorById(req.params.id);
  res.json({ tutor });
});

export const createMine = asyncHandler(async (req, res) => {
  const tutor = await tutorService.createProfile(req.user.id, req.body);
  res.status(201).json({ tutor });
});

export const updateMine = asyncHandler(async (req, res) => {
  const tutor = await tutorService.updateProfile(req.user.id, req.body);
  res.json({ tutor });
});

export const getMine = asyncHandler(async (req, res) => {
  const tutor = await tutorService.getTutorByUserId(req.user.id);
  res.json({ tutor });
});

export const setSubjects = asyncHandler(async (req, res) => {
  const tutor = await tutorService.setSubjects(req.user.id, req.body.subjectIds || []);
  res.json({ tutor });
});

export const publicAvailability = asyncHandler(async (req, res) => {
  const slots = await availabilityService.listPublicAvailability(req.params.id, req.query);
  res.json({ slots });
});

export const myAvailability = asyncHandler(async (req, res) => {
  const slots = await availabilityService.listMyAvailability(req.user.id);
  res.json({ slots });
});

export const createAvailability = asyncHandler(async (req, res) => {
  const slot = await availabilityService.createSlot(req.user.id, req.body);
  res.status(201).json({ slot });
});

export const updateAvailability = asyncHandler(async (req, res) => {
  const slot = await availabilityService.updateSlot(req.user.id, req.params.slotId, req.body);
  res.json({ slot });
});

export const deleteAvailability = asyncHandler(async (req, res) => {
  const result = await availabilityService.deleteSlot(req.user.id, req.params.slotId);
  res.json(result);
});

export const listReviews = asyncHandler(async (req, res) => {
  const reviews = await reviewService.listTutorReviews(req.params.id);
  res.json({ reviews });
});
