"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const payment_controller_1 = require("../controllers/payment.controller");
const auth_middleware_1 = require("../middlewares/auth.middleware");
const router = (0, express_1.Router)();
// Create Order (Protected)
router.post('/create-order', auth_middleware_1.authenticateToken, payment_controller_1.createPaymentOrder);
// Check Status (Public - accessible by generic ID, or we could secure it)
// Checking payment status via polling
router.get('/status/:id', payment_controller_1.getOrderStatus);
// Webhook (Public - called by Bank/Casso/SePay)
router.post('/webhook', payment_controller_1.handlePaymentWebhook);
exports.default = router;
