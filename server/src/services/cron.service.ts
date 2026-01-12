import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export class CronService {
    constructor() {
        this.init();
    }

    init() {
        console.log('[CronService] Initialized order cleanup job (every 60s)');
        // Run every 60 seconds
        setInterval(this.cleanupExpiredOrders, 60 * 1000);
    }

    async cleanupExpiredOrders() {
        try {
            const expirationTime = new Date(Date.now() - 15 * 60 * 1000); // 15 minutes ago

            const result = await prisma.order.updateMany({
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
        } catch (error) {
            console.error('[CronService] Error cleaning up orders:', error);
        }
    }
}
