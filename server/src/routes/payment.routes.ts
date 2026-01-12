import { Router } from 'express';
import { createPaymentOrder, getOrderStatus, handlePaymentWebhook } from '../controllers/payment.controller';
import { authenticateToken } from '../middlewares/auth.middleware';

const router = Router();

// Create Order (Protected)
router.post('/create-order', authenticateToken, createPaymentOrder);

// Check Status (Public - accessible by generic ID, or we could secure it)
// Checking payment status via polling
router.get('/status/:id', getOrderStatus);

// Webhook (Public - called by Bank/Casso/SePay)
router.post('/webhook', handlePaymentWebhook);

export default router;
