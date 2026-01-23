import { Request, Response } from 'express';
import { PaymentService } from '../services/payment.service';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();
const paymentService = new PaymentService();

export const createPaymentOrder = async (req: Request, res: Response) => {
    try {
        const userId = (req as any).user?.id;
        const { courseId } = req.body;

        if (!userId || !courseId) {
            res.status(400).json({ error: 'Missing userId or courseId' });
            return;
        }

        const result = await paymentService.createPaymentOrder(userId, courseId);

        res.json({
            success: true,
            data: result
        });
    } catch (error: any) {
        console.error('Create Order Error:', error);
        res.status(500).json({ error: error.message || 'Failed to create order' });
    }
};

export const getOrderStatus = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;

        const order = await prisma.order.findUnique({
            where: { id: String(id) },
            select: {
                id: true,
                status: true,
                paymentCode: true,
                totalAmount: true,
                expiresAt: true,
                courseIds: true,
                userId: true
            }
        });

        if (!order) {
            res.status(404).json({ error: 'Order not found' });
            return;
        }

        res.json({
            success: true,
            data: order
        });
    } catch (error: any) {
        console.error('Get Status Error:', error);
        res.status(500).json({ error: 'Failed to fetch status' });
    }
};

/**
 * Webhook that receives bank transaction notifications
 * Compatible with Casso/SePay standard JSON payload
 */
export const handlePaymentWebhook = async (req: Request, res: Response) => {
    try {
        const expectedSecret = process.env.PAYMENT_WEBHOOK_SECRET;
        if (expectedSecret) {
            const providedSecret = String(req.headers['x-webhook-secret'] || '');
            if (providedSecret !== expectedSecret) {
                return res.status(401).json({ error: 'Unauthorized' });
            }
        }

        const payload = req.body;

        console.log('Received Webhook:', JSON.stringify(payload));

        let transactions: any[] = [];

        if (Array.isArray(payload)) {
            transactions = payload;
        } else if (payload.transactions && Array.isArray(payload.transactions)) {
            transactions = payload.transactions;
        } else if (payload.data && Array.isArray(payload.data)) {
            transactions = payload.data;
        } else {
            transactions = [payload];
        }

        for (const tx of transactions) {
            // Normalize fields
            const amount = Number(tx.amount_in || tx.amount || 0);
            const description = tx.transaction_content || tx.description || tx.content || '';
            const transactionId = tx.transaction_id || tx.tid || '';

            if (amount > 0 && description) {
                await paymentService.processWebhookTransaction({
                    amount,
                    description,
                    transactionId: String(transactionId)
                });
            }
        }

        res.json({ success: true, message: 'Webhook received' });

    } catch (error: any) {
        console.error('Webhook Error:', error);
        res.status(500).json({ error: 'Webhook processing failed' });
    }
};
