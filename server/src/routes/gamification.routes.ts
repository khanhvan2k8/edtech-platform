
import { Router } from 'express';
import { authenticateToken } from '../middlewares/auth.middleware';
import {
    getGamificationProfile,
    spinWheel,
    requestWithdrawal,
    convertPoints,
    checkLoginStreak
} from '../controllers/gamification.controller';
import { Request, Response } from 'express';

const router = Router();

router.get('/profile', authenticateToken, getGamificationProfile);
router.post('/spin', authenticateToken, spinWheel);
router.post('/withdraw', authenticateToken, requestWithdrawal);
router.post('/convert', authenticateToken, convertPoints);

router.post('/daily-checkin', authenticateToken, async (req: Request, res: Response) => {
    try {
        const userId = (req as any).user.userId;
        // Logic imported from controller
        const result = await checkLoginStreak(userId);
        res.json(result || { message: 'Streak already updated today' });
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
});

export default router;
