"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.handleBankWebhook = exports.checkPayment = exports.getOrder = exports.updateOrder = exports.createOrder = void 0;
const client_1 = require("@prisma/client");
const payment_service_1 = require("../services/payment.service");
const googleSheet_service_1 = require("../services/googleSheet.service");
const prisma = new client_1.PrismaClient();
const paymentService = new payment_service_1.PaymentService();
// Create a new order
const createOrder = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { courseIds } = req.body;
        const userId = req.user.userId; // From auth middleware
        if (!courseIds || courseIds.length === 0) {
            return res.status(400).json({ message: 'Course IDs are required' });
        }
        // Use PaymentService to handle logic (pricing, validation, code generation)
        const paymentResult = yield paymentService.createPaymentOrder(userId, courseIds);
        // Fetch full order to return complete details
        const fullOrder = yield prisma.order.findUnique({
            where: { id: paymentResult.orderId }
        });
        if (!fullOrder)
            throw new Error("Order creation failed");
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
    }
    catch (error) {
        console.error('Create order error:', error);
        res.status(500).json({ message: error.message || 'Server error' });
    }
});
exports.createOrder = createOrder;
// Update order (add/remove items)
const updateOrder = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const orderId = req.params.orderId;
        const { courseIds } = req.body;
        const userId = req.user.userId;
        if (!courseIds || courseIds.length === 0) {
            return res.status(400).json({ message: 'Course IDs are required' });
        }
        const updatedOrder = yield paymentService.updatePaymentOrder(orderId, userId, courseIds);
        res.json({
            success: true,
            order: updatedOrder
        });
    }
    catch (error) {
        console.error('Update order error:', error);
        res.status(500).json({ message: error.message || 'Failed to update order' });
    }
});
exports.updateOrder = updateOrder;
// Get order by ID
const getOrder = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const orderId = req.params.orderId;
        const order = yield prisma.order.findUnique({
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
        // Check if order is expired
        if (order.status === 'PENDING' && new Date() > order.expiresAt) {
            yield prisma.order.update({
                where: { id: orderId },
                data: { status: 'EXPIRED' },
            });
            order.status = 'EXPIRED';
        }
        res.json({ order });
    }
    catch (error) {
        console.error('Get order error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});
exports.getOrder = getOrder;
// Check payment status (manual trigger)
const checkPayment = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const orderId = req.params.orderId;
        const order = yield prisma.order.findUnique({
            where: { id: orderId },
        });
        if (!order) {
            return res.status(404).json({ message: 'Order not found' });
        }
        if (order.status === 'PAID') {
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
    }
    catch (error) {
        console.error('Check payment error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});
exports.checkPayment = checkPayment;
// Webhook handler for bank notifications (Casso/Sep)
const handleBankWebhook = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { amount, description, transactionDate } = req.body;
        // Extract payment code from description (e.g., "EDUZONE ABC123")
        const match = description.match(/EDUZONE\s+([A-Z0-9]{6})/i);
        if (!match) {
            return res.status(200).json({ message: 'Not an EduZone transaction' });
        }
        const paymentCode = match[1].toUpperCase();
        // Find the order
        const order = yield prisma.order.findUnique({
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
        const updatedOrder = yield prisma.order.update({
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
        googleSheet_service_1.googleSheetService.appendOrder({
            orderId: updatedOrder.id,
            username: updatedOrder.user.username || updatedOrder.user.email,
            courseIds: updatedOrder.courseIds,
            amount: updatedOrder.totalAmount,
            paymentCode: updatedOrder.paymentCode,
            paidAt: updatedOrder.paidAt || new Date()
        }).catch(err => console.error("Sheet Sync Error:", err));
        // Create enrollments for all courses in the order
        for (const courseId of order.courseIds) {
            yield prisma.enrollment.findFirst({
                where: {
                    userId: order.userId,
                    courseId: courseId,
                },
            }).then((existing) => __awaiter(void 0, void 0, void 0, function* () {
                if (!existing) {
                    yield prisma.enrollment.create({
                        data: {
                            userId: order.userId,
                            courseId: courseId,
                        },
                    });
                }
            }));
        }
        res.json({ message: 'Payment verified and courses unlocked!' });
    }
    catch (error) {
        console.error('Webhook error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});
exports.handleBankWebhook = handleBankWebhook;
