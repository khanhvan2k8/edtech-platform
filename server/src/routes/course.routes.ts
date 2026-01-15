import { Router } from 'express';
import { getCourses, getCourseById, createCourse, getMyEnrollments, updateCourse } from '../controllers/course.controller';
import { authenticateToken, isAdmin } from '../middlewares/auth.middleware';

const router = Router();

// Protected routes
router.get('/my/enrollments', authenticateToken, getMyEnrollments);

// Public routes
router.get('/', getCourses);
router.get('/:id', getCourseById);
router.post('/', authenticateToken, isAdmin, createCourse);
router.put('/:id', authenticateToken, isAdmin, updateCourse);

export default router;
