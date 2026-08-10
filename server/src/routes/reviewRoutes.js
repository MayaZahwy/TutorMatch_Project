import { Router } from 'express';
import * as reviewController from '../controllers/reviewController.js';
import { authenticate, authorize } from '../middleware/auth.js';

const router = Router();
router.post('/', authenticate, authorize('student'), reviewController.create);
export default router;
