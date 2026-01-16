import { PrismaClient, Order, Transaction } from '@prisma/client';
import crypto from 'crypto';
import { sendCourseLinks } from './email.service';
import { googleDriveService } from './google-drive.service';

const prisma = new PrismaClient();

export class PaymentService {
    /**
     * Generates a unique payment code like "KH_9A3F2"
     * Format: PREFIX + Random String
     * Retries if collision occurs.
     */
    async generateUniquePaymentCode(prefix: string = 'KH'): Promise<string> {
        let isUnique = false;
        let paymentCode = '';

        // Safety brake to prevent infinite loops
        let attempts = 0;
        const maxAttempts = 10;

        while (!isUnique && attempts < maxAttempts) {
            // Generate a simplified random string (e.g., 5 chars)
            // We use base36 to get numbers and letters, sliced to random part
            const randomPart = crypto.randomBytes(3).toString('hex').toUpperCase(); // 6 chars hex
            paymentCode = `${prefix}_${randomPart}`;

            // Check existence
            const existingToken = await prisma.order.findUnique({
                where: { paymentCode },
            });

            if (!existingToken) {
                isUnique = true;
            }
            attempts++;
        }

        if (!isUnique) {
            throw new Error('Failed to generate unique payment code. Please try again.');
        }

        return paymentCode;
    }

    /**
     * Create an Order for a Course
     */
    async createPaymentOrder(userId: string, courseIds: string[]) {
        // 1. Get Courses details (Optional validation)
        // const courses = await prisma.course.findMany({
        //     where: { id: { in: courseIds } },
        // });

        // if (courses.length !== courseIds.length) {
        //     console.warn('One or more courses not found in DB, proceeding anyway for legacy/hardcoded items');
        // }

        const count = courseIds.length;
        let totalAmount = 0;
        if (count === 1) {
            totalAmount = 39000;
        } else if (count === 2) {
            totalAmount = 59000;
        } else if (count === 3) {
            totalAmount = 99000;
        } else if (count === 4) {
            totalAmount = 139000;
        } else if (count >= 5) {
            totalAmount = count * 30000;
        } else {
            // Fallback
            totalAmount = count * 39000;
        }

        console.log(`[Pricing Debug] Courses: ${count}, Total: ${totalAmount}`);

        // 3. Generate unique content
        const paymentCode = await this.generateUniquePaymentCode('KH'); // e.g. KH_123ABC

        // 4. Create Order
        const order = await prisma.order.create({
            data: {
                userId,
                courseIds,
                totalAmount,
                paymentCode: paymentCode,
                status: 'PENDING',
                expiresAt: new Date(Date.now() + 30 * 60 * 1000), // 30 minutes
            },
        });

        return {
            orderId: order.id,
            amount: order.totalAmount,
            paymentCode: order.paymentCode,
            qrUrl: `https://img.vietqr.io/image/MB-0362649235-compact2.jpg?amount=${order.totalAmount}&addInfo=${order.paymentCode}&accountName=VAN%20TIEN%20KHANH`,
        };
    }

    /**
     * Update an existing Order (e.g. user changes selection)
     */
    async updatePaymentOrder(orderId: string, userId: string, courseIds: string[]) {
        // Recalculate Logic (Same as create)
        const count = courseIds.length;
        let totalAmount = 0;
        if (count === 1) totalAmount = 39000;
        else if (count === 2) totalAmount = 59000;
        else if (count === 3) totalAmount = 99000;
        else if (count === 4) totalAmount = 139000;
        else if (count >= 5) totalAmount = count * 30000;
        else totalAmount = count * 39000; // Fallback

        // Update Order
        const updatedOrder = await prisma.order.update({
            where: { id: orderId, userId: userId, status: 'PENDING' },
            data: {
                courseIds: courseIds,
                totalAmount: totalAmount
            }
        });

        return {
            orderId: updatedOrder.id,
            amount: updatedOrder.totalAmount,
            paymentCode: updatedOrder.paymentCode,
            qrUrl: `https://img.vietqr.io/image/MB-0362649235-compact2.jpg?amount=${updatedOrder.totalAmount}&addInfo=${updatedOrder.paymentCode}&accountName=VAN%20TIEN%20KHANH`,
        };
    }

    /**
     * Process incoming Webhook from Bank Sync (Casso/SePay)
     */
    async processWebhookTransaction(transactionData: {
        amount: number;
        description: string; // The content of the transfer
        transactionId?: string; // Bank transaction ID
        date?: Date;
    }) {
        const { amount, description, transactionId } = transactionData;

        console.log(`[Payment Webhook] Processing: ${description} - ${amount}`);

        // 1. Extract Payment Code from description
        const match = description.match(/(KH_[A-F0-9]+)/i);

        if (!match) {
            console.log('[Payment Webhook] No payment code pattern found in description.');
            return { success: false, message: 'No payment code found' };
        }

        const paymentCode = match[0].toUpperCase(); // e.g. KH_9A3F2

        // 2. Find Pending Order
        const order = await prisma.order.findUnique({
            where: { paymentCode },
            include: { user: true },
        });

        if (!order) {
            console.log(`[Payment Webhook] Order not found for code: ${paymentCode}`);
            return { success: false, message: 'Order not found' };
        }

        if (order.status === 'SUCCESS') {
            console.log('[Payment Webhook] Order already completed.');
            return { success: true, message: 'Order already completed' };
        }

        // 3. Validate Amount
        if (amount < order.totalAmount) {
            console.log(`[Payment Webhook] Insufficient amount. Expected ${order.totalAmount}, got ${amount}`);
            return { success: false, message: 'Insufficient amount' };
        }

        // 4. Update Order -> Success
        await prisma.$transaction(async (tx) => {
            // A. Update Order
            await tx.order.update({
                where: { id: order.id },
                data: {
                    status: 'SUCCESS', // Fixed status enum if needed. Schema says String, defaulting to PENDING. Usually 'PAID' or 'SUCCESS'.
                    // Code below used 'SUCCESS', consistent with previous.
                },
            });

            // B. Create Transaction Log
            await tx.transaction.create({
                data: {
                    orderId: order.id,
                    amount: amount,
                    content: description,
                    bankAccount: 'MB_0362649235',
                    transactionDate: new Date(),
                },
            });

            // C. Grant Course Access (Enrollment)
            if (order.courseIds && order.courseIds.length > 0) {
                // BONUS SPIN CHECK
                if (order.courseIds.length >= 4) {
                    await tx.user.update({
                        where: { id: order.userId },
                        data: { spinCount: { increment: 1 } }
                    });

                    // Optional: Log bonus
                    await tx.pointHistory.create({
                        data: {
                            userId: order.userId,
                            amount: 0,
                            type: 'PURCHASE_BONUS',
                            description: 'Bonus Spin for buying 4+ courses'
                        }
                    });
                }

                for (const cId of order.courseIds) {
                    const exists = await tx.enrollment.findUnique({
                        where: {
                            userId_courseId: {
                                userId: order.userId,
                                courseId: cId
                            }
                        }
                    });

                    if (!exists) {
                        await tx.enrollment.create({
                            data: {
                                userId: order.userId,
                                courseId: cId,
                            },
                        });
                    }
                }
            }
        });

        // 5. 🚀 AUTO GRANT GOOGLE DRIVE PERMISSIONS
        let drivePermissionResults: any[] = [];
        if (order.courseIds.length > 0 && order.user.email && googleDriveService.isReady()) {
            try {
                console.log(`[Auto Drive] Starting permission grant for ${order.user.email}`);

                // Lấy danh sách Drive File IDs từ courses
                const courses = await prisma.course.findMany({
                    where: { id: { in: order.courseIds } },
                    select: {
                        id: true,
                        title: true,
                        driveFileId: true,
                        contentUrl: true
                    }
                });

                const coursesWithDrive = courses.filter(c => c.driveFileId);

                if (coursesWithDrive.length > 0) {
                    const fileIds = coursesWithDrive.map(c => c.driveFileId!);

                    console.log(`[Auto Drive] Granting ${fileIds.length} file permissions to ${order.user.email}`);

                    // Cấp quyền với retry
                    drivePermissionResults = await googleDriveService.grantMultiplePermissions(
                        fileIds,
                        order.user.email,
                        2 // Max 2 retries
                    );

                    const successCount = drivePermissionResults.filter(r => r.success).length;
                    const failedCount = drivePermissionResults.length - successCount;

                    console.log(`[Auto Drive] ✓ Success: ${successCount}, ✗ Failed: ${failedCount}`);

                    // Lưu log vào database
                    try {
                        await prisma.drivePermissionLog.create({
                            data: {
                                orderId: order.id,
                                userId: order.userId,
                                userEmail: order.user.email,
                                fileIds: fileIds,
                                results: JSON.stringify(drivePermissionResults),
                                status: failedCount === 0 ? 'SUCCESS' : (successCount > 0 ? 'PARTIAL' : 'FAILED'),
                                createdAt: new Date()
                            }
                        });
                    } catch (logErr) {
                        console.error('[Auto Drive] Failed to create log:', logErr);
                        // Không throw error, tiếp tục flow
                    }
                } else {
                    console.log(`[Auto Drive] No courses with driveFileId found`);
                }
            } catch (driveError: any) {
                console.error('[Auto Drive] ✗ Critical error:', driveError.message);
                // Không throw - vẫn tiếp tục gửi email
            }
        } else if (!googleDriveService.isReady()) {
            console.warn('[Auto Drive] Service not ready, skipping Drive permissions');
        }

        // 6. Send Email with Links
        if (order.courseIds.length > 0 && order.user.email) {
            try {
                // Fetch course details
                const courses = await prisma.course.findMany({
                    where: { id: { in: order.courseIds } },
                    select: { title: true, contentUrl: true }
                });

                // Filter out courses without valid links (optional)
                const coursesWithLinks = courses.filter(c => c.contentUrl && c.contentUrl.length > 0);

                if (coursesWithLinks.length > 0) {
                    await sendCourseLinks(order.user.email, coursesWithLinks as any);
                }
            } catch (emailErr) {
                console.error("Failed to send course links email", emailErr);
            }
        }

        console.log(`[Payment Webhook] Successfully processed order ${order.id} for user ${order.userId}`);
        return { success: true, message: 'Payment processed successfully' };
    }
}
