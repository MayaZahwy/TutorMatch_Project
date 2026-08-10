import { Router } from 'express';
import * as bookingController from '../controllers/bookingController.js';
import { authenticate, authorize } from '../middleware/auth.js';

const router = Router();

router.post('/', authenticate, authorize('student'), bookingController.create);
router.get('/me', authenticate, authorize('student'), bookingController.mine);
router.get('/tutor', authenticate, authorize('tutor'), bookingController.tutorList);
router.patch('/:id/accept', authenticate, authorize('tutor'), bookingController.accept);
router.patch('/:id/reject', authenticate, authorize('tutor'), bookingController.reject);
router.patch('/:id/cancel', authenticate, authorize('student', 'tutor'), bookingController.cancel);
router.patch('/:id/complete', authenticate, authorize('tutor'), bookingController.complete);

export default router;
