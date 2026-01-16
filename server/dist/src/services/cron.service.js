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
exports.CronService = void 0;
const client_1 = require("@prisma/client");
const prisma = new client_1.PrismaClient();
class CronService {
    constructor() {
        this.init();
    }
    init() {
        console.log('[CronService] Initialized order cleanup job (every 60s)');
        // Run every 60 seconds
        setInterval(this.cleanupExpiredOrders, 60 * 1000);
    }
    cleanupExpiredOrders() {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const expirationTime = new Date(Date.now() - 15 * 60 * 1000); // 15 minutes ago
                const result = yield prisma.order.updateMany({
                    where: {
                        status: 'PENDING',
                        createdAt: {
                            lt: expirationTime,
                        },
                    },
                    data: {
                        status: 'CANCELLED',
                    },
                });
                if (result.count > 0) {
                    console.log(`[CronService] Cancelled ${result.count} expired orders.`);
                }
            }
            catch (error) {
                console.error('[CronService] Error cleaning up orders:', error);
            }
        });
    }
}
exports.CronService = CronService;
