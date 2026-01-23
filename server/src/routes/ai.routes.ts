import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { chatWithAI } from '../controllers/ai.controller';

const router = Router();

const aiLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 60,
    standardHeaders: true,
    legacyHeaders: false,
});

// Public chat endpoint (rate limit can be added here)
router.post('/chat', aiLimiter, chatWithAI);

export default router;
