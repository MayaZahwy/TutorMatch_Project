import { Router } from 'express';
import * as subjectController from '../controllers/subjectController.js';

const router = Router();
router.get('/', subjectController.list);
export default router;
