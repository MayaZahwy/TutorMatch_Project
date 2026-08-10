import { Router } from 'express';
import * as tutorController from '../controllers/tutorController.js';
import { authenticate, authorize } from '../middleware/auth.js';

const router = Router();

router.get('/', tutorController.search);
router.get('/me', authenticate, authorize('tutor'), tutorController.getMine);
router.post('/me', authenticate, authorize('tutor'), tutorController.createMine);
router.put('/me', authenticate, authorize('tutor'), tutorController.updateMine);
router.put('/me/subjects', authenticate, authorize('tutor'), tutorController.setSubjects);
router.get('/me/availability', authenticate, authorize('tutor'), tutorController.myAvailability);
router.post('/me/availability', authenticate, authorize('tutor'), tutorController.createAvailability);
router.patch(
  '/me/availability/:slotId',
  authenticate,
  authorize('tutor'),
  tutorController.updateAvailability
);
router.delete(
  '/me/availability/:slotId',
  authenticate,
  authorize('tutor'),
  tutorController.deleteAvailability
);

router.get('/:id', tutorController.getById);
router.get('/:id/availability', tutorController.publicAvailability);
router.get('/:id/reviews', tutorController.listReviews);

export default router;
