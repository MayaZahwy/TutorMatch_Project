import { Router } from 'express';
import * as adminController from '../controllers/adminController.js';
import { authenticate, authorize } from '../middleware/auth.js';

const router = Router();

router.use(authenticate, authorize('admin'));
router.get('/users', adminController.listUsers);
router.patch('/users/:id', adminController.updateUser);
router.get('/stats', adminController.stats);

export default router;
