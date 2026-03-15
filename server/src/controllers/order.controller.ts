import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { PaymentService } from '../services/payment.service';
import { googleSheetService } from '../services/googleSheet.service';

const prisma = new PrismaClient();
const paymentService = new PaymentService();

// Create a new order
export const createOrder = async (req: Request, res: Response) => {
    try {
        const { courseIds } = req.body;
        const userId = (req as any).user.userId; // From auth middleware

        if (!courseIds || courseIds.length === 0) {
            return res.status(400).json({ message: 'Course IDs are required' });
        }

        // Use PaymentService to handle logic (pricing, validation, code generation)
        const paymentResult = await paymentService.createPaymentOrder(userId, courseIds);

        // Fetch full order to return complete details
        const fullOrder = await prisma.order.findUnique({
            where: { id: paymentResult.orderId }
        });

        if (!fullOrder) throw new Error("Order creation failed");

        res.status(201).json({
            order: {
                id: fullOrder.id,
                paymentCode: fullOrder.paymentCode,
                transferContent: fullOrder.transferContent,
                totalAmount: fullOrder.totalAmount,
                expiresAt: fullOrder.expiresAt,
                courseIds: fullOrder.courseIds,
                qrUrl: paymentResult.qrUrl
            },
        });
    } catch (error: any) {
        console.error('Create order error:', error);
        res.status(500).json({ message: error.message || 'Server error' });
    }
};

// Update order (add/remove items)
export const updateOrder = async (req: Request, res: Response) => {
    try {
        const orderId = req.params.orderId as string;
        const { courseIds } = req.body;
        const userId = (req as any).user.userId;

        if (!courseIds || courseIds.length === 0) {
            return res.status(400).json({ message: 'Course IDs are required' });
        }

        const updatedOrder = await paymentService.updatePaymentOrder(orderId, userId, courseIds);

        res.json({
            success: true,
            order: updatedOrder
        });
    } catch (error: any) {
        console.error('Update order error:', error);
        res.status(500).json({ message: error.message || 'Failed to update order' });
    }
};

// Get order by ID
export const getOrder = async (req: Request, res: Response) => {
    try {
        const orderId = req.params.orderId as string;
        const requester = (req as any).user;
        const requesterUserId = requester?.userId || requester?.id;
        const requesterRole = requester?.role;

        const order = await prisma.order.findUnique({
            where: { id: orderId },
            include: {
                user: {
                    select: { id: true, name: true, email: true },
                },
                transaction: true,
            },
        });

        if (!order) {
            return res.status(404).json({ message: 'Order not found' });
        }

        if (requesterRole !== 'ADMIN' && requesterUserId && order.userId !== requesterUserId) {
            return res.status(403).json({ message: 'Forbidden' });
        }

        // Check if order is expired
        if (order.status === 'PENDING' && new Date() > order.expiresAt) {
            await prisma.order.update({
                where: { id: orderId },
                data: { status: 'EXPIRED' },
            });
            order.status = 'EXPIRED';
        }

        res.json({ order });
    } catch (error) {
        console.error('Get order error:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

// Check payment status (manual trigger)
export const checkPayment = async (req: Request, res: Response) => {
    try {
        const orderId = req.params.orderId as string;
        const requester = (req as any).user;
        const requesterUserId = requester?.userId || requester?.id;
        const requesterRole = requester?.role;

        const order = await prisma.order.findUnique({
            where: { id: orderId },
        });

        if (!order) {
            return res.status(404).json({ message: 'Order not found' });
        }

        if (requesterRole !== 'ADMIN' && (!requesterUserId || order.userId !== requesterUserId)) {
            return res.status(403).json({ message: 'Forbidden' });
        }

        if (order.status === 'PAID' || order.status === 'SUCCESS') {
            return res.json({ message: 'Order already paid', order });
        }

        if (order.status === 'EXPIRED') {
            return res.status(400).json({ message: 'Order has expired' });
        }

        // TODO: Call bank API to verify transaction
        // For now, return pending status
        // This will be implemented when you add Casso/Sep API key

        res.json({
            message: 'Checking payment...',
            order,
            note: 'Bank API integration pending. Add CASSO_API_KEY or SEP_API_KEY to .env',
        });
    } catch (error) {
        console.error('Check payment error:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

// Webhook handler for bank notifications (Casso/Sep)
export const handleBankWebhook = async (req: Request, res: Response) => {
    try {
        const expectedSecret = process.env.BANK_WEBHOOK_SECRET;
        if (expectedSecret) {
            const providedSecret = String(req.headers['x-webhook-secret'] || '');
            if (providedSecret !== expectedSecret) {
                return res.status(401).json({ message: 'Unauthorized' });
            }
        }

        const { amount, description, transactionDate } = req.body;

        // Extract payment code from description (e.g., "EDUZONE ABC123")
        const match = description.match(/EDUZONE\s+([A-Z0-9]{6})/i);

        if (!match) {
            return res.status(200).json({ message: 'Not an EduZone transaction' });
        }

        const paymentCode = match[1].toUpperCase();

        // Find the order
        const order = await prisma.order.findUnique({
            where: { paymentCode },
        });

        if (!order) {
            return res.status(404).json({ message: 'Order not found' });
        }

        // Verify amount matches
        if (amount !== order.totalAmount) {
            console.error(`Amount mismatch: expected ${order.totalAmount}, got ${amount}`);
            return res.status(400).json({ message: 'Amount mismatch' });
        }

        // Verify order not expired
        if (new Date() > order.expiresAt) {
            return res.status(400).json({ message: 'Order expired' });
        }

        // Update order status to PAID
        const updatedOrder = await prisma.order.update({
            where: { id: order.id },
            data: {
                status: 'PAID',
                paidAt: new Date(transactionDate),
                transaction: {
                    create: {
                        amount,
                        content: description,
                        transactionDate: new Date(transactionDate),
                    },
                },
            },
            include: { user: true } // Fetch user to get username
        });

        // Log to Google Sheets
        googleSheetService.appendOrder({
            orderId: updatedOrder.id,
            username: updatedOrder.user.username || updatedOrder.user.email,
            courseIds: updatedOrder.courseIds,
            amount: updatedOrder.totalAmount,
            paymentCode: updatedOrder.paymentCode,
            paidAt: updatedOrder.paidAt || new Date()
        }).catch(err => console.error("Sheet Sync Error:", err));

        // Create enrollments for all courses in the order
        for (const courseId of order.courseIds) {
            await prisma.enrollment.findFirst({
                where: {
                    userId: order.userId,
                    courseId: courseId,
                },
            }).then(async (existing) => {
                if (!existing) {
                    await prisma.enrollment.create({
                        data: {
                            userId: order.userId,
                            courseId: courseId,
                        },
                    });
                }
            });
        }

        res.json({ message: 'Payment verified and courses unlocked!' });
    } catch (error) {
        console.error('Webhook error:', error);
        res.status(500).json({ message: 'Server error' });
    }
};
