import { Router } from 'express';
import { createOrder, getOrder, checkPayment, handleBankWebhook } from '../controllers/order.controller';
import { authMiddleware } from '../middlewares/auth.middleware';

const router = Router();

// Protected routes (require authentication)
router.post('/create', authMiddleware, createOrder);
router.get('/:orderId', authMiddleware, getOrder);
router.post('/:orderId/check-payment', authMiddleware, checkPayment);

// Public webhook endpoint (called by bank API)
router.post('/webhook/bank', handleBankWebhook);

export default router;
