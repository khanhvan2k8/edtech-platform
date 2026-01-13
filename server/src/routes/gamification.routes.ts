
import { Router } from 'express';
import { authenticateToken } from '../middlewares/auth.middleware';
import {
    getGamificationProfile,
    spinWheel,
    requestWithdrawal,
    convertPoints,
    dailyCheckIn
} from '../controllers/gamification.controller';
import { Request, Response } from 'express';

const router = Router();

router.get('/profile', authenticateToken, getGamificationProfile);
router.post('/spin', authenticateToken, spinWheel);
router.post('/withdraw', authenticateToken, requestWithdrawal);
router.post('/convert', authenticateToken, convertPoints);
router.post('/daily-checkin', authenticateToken, dailyCheckIn);

export default router;
