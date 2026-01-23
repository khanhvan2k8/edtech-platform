import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { register, login, getAllUsers } from '../controllers/auth.controller';
import { authenticateToken, isAdmin } from '../middlewares/auth.middleware';

const router = Router();

const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 30,
    standardHeaders: true,
    legacyHeaders: false,
});

router.post('/register', authLimiter, register);
router.post('/login', authLimiter, login);
router.get('/users', authenticateToken, isAdmin, getAllUsers);

export default router;
