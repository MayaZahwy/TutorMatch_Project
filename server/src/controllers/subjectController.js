import * as subjectService from '../services/subjectService.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const list = asyncHandler(async (req, res) => {
  const subjects = await subjectService.listSubjects();
  res.json({ subjects });
});
