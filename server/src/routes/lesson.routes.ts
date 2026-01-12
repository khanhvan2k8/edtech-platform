import { Router } from 'express';
import * as lessonController from '../controllers/lesson.controller';
import { authenticateToken, isAdmin } from '../middlewares/auth.middleware';

const router = Router();

router.get('/course/:courseId', lessonController.getLessonsByCourse);
router.post('/', authenticateToken, isAdmin, lessonController.createLesson);
router.put('/:id', authenticateToken, isAdmin, lessonController.updateLesson);
router.delete('/:id', authenticateToken, isAdmin, lessonController.deleteLesson);

export default router;
