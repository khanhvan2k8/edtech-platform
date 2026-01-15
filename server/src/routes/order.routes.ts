import { Router, Request, Response } from 'express';
import { createOrder, getOrder, checkPayment, handleBankWebhook, updateOrder } from '../controllers/order.controller';
import { authenticateToken } from '../middlewares/auth.middleware';

const router = Router();

// Protected routes (require authentication)
router.post('/create', authenticateToken, createOrder);
router.put('/:orderId', authenticateToken, updateOrder);
router.get('/:orderId', authenticateToken, getOrder);
router.post('/:orderId/check-payment', authenticateToken, checkPayment);

// Public webhook endpoint (called by bank API)
router.post('/webhook/bank', (req, res, next) => { handleBankWebhook(req, res).catch(next) });

export default router;
