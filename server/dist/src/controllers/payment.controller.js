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
exports.handlePaymentWebhook = exports.getOrderStatus = exports.createPaymentOrder = void 0;
const payment_service_1 = require("../services/payment.service");
const client_1 = require("@prisma/client");
const prisma = new client_1.PrismaClient();
const paymentService = new payment_service_1.PaymentService();
const createPaymentOrder = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    try {
        const userId = (_a = req.user) === null || _a === void 0 ? void 0 : _a.id;
        const { courseId } = req.body;
        if (!userId || !courseId) {
            res.status(400).json({ error: 'Missing userId or courseId' });
            return;
        }
        const result = yield paymentService.createPaymentOrder(userId, courseId);
        res.json({
            success: true,
            data: result
        });
    }
    catch (error) {
        console.error('Create Order Error:', error);
        res.status(500).json({ error: error.message || 'Failed to create order' });
    }
});
exports.createPaymentOrder = createPaymentOrder;
const getOrderStatus = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { id } = req.params;
        const order = yield prisma.order.findUnique({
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
    }
    catch (error) {
        console.error('Get Status Error:', error);
        res.status(500).json({ error: 'Failed to fetch status' });
    }
});
exports.getOrderStatus = getOrderStatus;
/**
 * Webhook that receives bank transaction notifications
 * Compatible with Casso/SePay standard JSON payload
 */
const handlePaymentWebhook = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const payload = req.body;
        console.log('Received Webhook:', JSON.stringify(payload));
        let transactions = [];
        if (Array.isArray(payload)) {
            transactions = payload;
        }
        else if (payload.transactions && Array.isArray(payload.transactions)) {
            transactions = payload.transactions;
        }
        else if (payload.data && Array.isArray(payload.data)) {
            transactions = payload.data;
        }
        else {
            transactions = [payload];
        }
        for (const tx of transactions) {
            // Normalize fields
            const amount = Number(tx.amount_in || tx.amount || 0);
            const description = tx.transaction_content || tx.description || tx.content || '';
            const transactionId = tx.transaction_id || tx.tid || '';
            if (amount > 0 && description) {
                yield paymentService.processWebhookTransaction({
                    amount,
                    description,
                    transactionId: String(transactionId)
                });
            }
        }
        res.json({ success: true, message: 'Webhook received' });
    }
    catch (error) {
        console.error('Webhook Error:', error);
        res.status(500).json({ error: 'Webhook processing failed' });
    }
});
exports.handlePaymentWebhook = handlePaymentWebhook;
