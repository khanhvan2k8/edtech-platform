"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const order_controller_1 = require("../controllers/order.controller");
const auth_middleware_1 = require("../middlewares/auth.middleware");
const router = (0, express_1.Router)();
// Protected routes (require authentication)
router.post('/create', auth_middleware_1.authenticateToken, order_controller_1.createOrder);
router.put('/:orderId', auth_middleware_1.authenticateToken, order_controller_1.updateOrder);
router.get('/:orderId', auth_middleware_1.authenticateToken, order_controller_1.getOrder);
router.post('/:orderId/check-payment', auth_middleware_1.authenticateToken, order_controller_1.checkPayment);
// Public webhook endpoint (called by bank API)
router.post('/webhook/bank', (req, res, next) => { (0, order_controller_1.handleBankWebhook)(req, res).catch(next); });
exports.default = router;
