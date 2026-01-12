import { Router } from 'express';
import { createOrder, getOrder, checkPayment, handleBankWebhook } from '../controllers/order.controller';
import { authenticateToken } from '../middlewares/auth.middleware';

const router = Router();

// Protected routes (require authentication)
router.post('/create', authenticateToken, createOrder);
router.get('/:orderId', authenticateToken, getOrder);
router.post('/:orderId/check-payment', authenticateToken, checkPayment);

// Public webhook endpoint (called by bank API)
router.post('/webhook/bank', handleBankWebhook);

export default router;
