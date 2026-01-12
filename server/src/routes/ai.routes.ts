import { Router } from 'express';
import { chatWithAI } from '../controllers/ai.controller';

const router = Router();

// Public chat endpoint (rate limit can be added here)
router.post('/chat', chatWithAI);

export default router;
