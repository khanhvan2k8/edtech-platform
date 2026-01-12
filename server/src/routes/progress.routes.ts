import { Router } from 'express';
import * as progressController from '../controllers/progress.controller';
import { authenticateToken } from '../middlewares/auth.middleware';

const router = Router();

router.post('/lesson', authenticateToken, progressController.updateLessonProgress);
router.get('/course/:courseId', authenticateToken, progressController.getCourseProgress);

export default router;
