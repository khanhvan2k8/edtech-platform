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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.PaymentService = void 0;
const client_1 = require("@prisma/client");
const crypto_1 = __importDefault(require("crypto"));
const email_service_1 = require("./email.service");
const google_drive_service_1 = require("./google-drive.service");
const prisma = new client_1.PrismaClient();
class PaymentService {
    /**
     * Generates a unique payment code like "KH_9A3F2"
     * Format: PREFIX + Random String
     * Retries if collision occurs.
     */
    generateUniquePaymentCode() {
        return __awaiter(this, arguments, void 0, function* (prefix = 'KH') {
            let isUnique = false;
            let paymentCode = '';
            // Safety brake to prevent infinite loops
            let attempts = 0;
            const maxAttempts = 10;
            while (!isUnique && attempts < maxAttempts) {
                // Generate a simplified random string (e.g., 5 chars)
                // We use base36 to get numbers and letters, sliced to random part
                const randomPart = crypto_1.default.randomBytes(3).toString('hex').toUpperCase(); // 6 chars hex
                paymentCode = `${prefix}_${randomPart}`;
                // Check existence
                const existingToken = yield prisma.order.findUnique({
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
        });
    }
    /**
     * Create an Order for a Course
     */
    createPaymentOrder(userId, courseIds) {
        return __awaiter(this, void 0, void 0, function* () {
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
            }
            else if (count === 2) {
                totalAmount = 59000;
            }
            else if (count === 3) {
                totalAmount = 99000;
            }
            else if (count === 4) {
                totalAmount = 139000;
            }
            else if (count >= 5) {
                totalAmount = count * 30000;
            }
            else {
                // Fallback
                totalAmount = count * 39000;
            }
            console.log(`[Pricing Debug] Courses: ${count}, Total: ${totalAmount}`);
            // 3. Generate unique content
            const paymentCode = yield this.generateUniquePaymentCode('KH'); // e.g. KH_123ABC
            // 4. Create Order
            const order = yield prisma.order.create({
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
        });
    }
    /**
     * Update an existing Order (e.g. user changes selection)
     */
    updatePaymentOrder(orderId, userId, courseIds) {
        return __awaiter(this, void 0, void 0, function* () {
            // Recalculate Logic (Same as create)
            const count = courseIds.length;
            let totalAmount = 0;
            if (count === 1)
                totalAmount = 39000;
            else if (count === 2)
                totalAmount = 59000;
            else if (count === 3)
                totalAmount = 99000;
            else if (count === 4)
                totalAmount = 139000;
            else if (count >= 5)
                totalAmount = count * 30000;
            else
                totalAmount = count * 39000; // Fallback
            // Update Order
            const updatedOrder = yield prisma.order.update({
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
        });
    }
    /**
     * Process incoming Webhook from Bank Sync (Casso/SePay)
     */
    processWebhookTransaction(transactionData) {
        return __awaiter(this, void 0, void 0, function* () {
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
            const order = yield prisma.order.findUnique({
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
            yield prisma.$transaction((tx) => __awaiter(this, void 0, void 0, function* () {
                // A. Update Order
                yield tx.order.update({
                    where: { id: order.id },
                    data: {
                        status: 'SUCCESS', // Fixed status enum if needed. Schema says String, defaulting to PENDING. Usually 'PAID' or 'SUCCESS'.
                        // Code below used 'SUCCESS', consistent with previous.
                    },
                });
                // B. Create Transaction Log
                yield tx.transaction.create({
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
                        yield tx.user.update({
                            where: { id: order.userId },
                            data: { spinCount: { increment: 1 } }
                        });
                        // Optional: Log bonus
                        yield tx.pointHistory.create({
                            data: {
                                userId: order.userId,
                                amount: 0,
                                type: 'PURCHASE_BONUS',
                                description: 'Bonus Spin for buying 4+ courses'
                            }
                        });
                    }
                    for (const cId of order.courseIds) {
                        const exists = yield tx.enrollment.findUnique({
                            where: {
                                userId_courseId: {
                                    userId: order.userId,
                                    courseId: cId
                                }
                            }
                        });
                        if (!exists) {
                            yield tx.enrollment.create({
                                data: {
                                    userId: order.userId,
                                    courseId: cId,
                                },
                            });
                        }
                    }
                }
            }));
            // 5. 🚀 AUTO GRANT GOOGLE DRIVE PERMISSIONS
            let drivePermissionResults = [];
            if (order.courseIds.length > 0 && order.user.email && google_drive_service_1.googleDriveService.isReady()) {
                try {
                    console.log(`[Auto Drive] Starting permission grant for ${order.user.email}`);
                    // Lấy danh sách Drive File IDs từ courses
                    const courses = yield prisma.course.findMany({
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
                        const fileIds = coursesWithDrive.map(c => c.driveFileId);
                        console.log(`[Auto Drive] Granting ${fileIds.length} file permissions to ${order.user.email}`);
                        // Cấp quyền với retry
                        drivePermissionResults = yield google_drive_service_1.googleDriveService.grantMultiplePermissions(fileIds, order.user.email, 2 // Max 2 retries
                        );
                        const successCount = drivePermissionResults.filter(r => r.success).length;
                        const failedCount = drivePermissionResults.length - successCount;
                        console.log(`[Auto Drive] ✓ Success: ${successCount}, ✗ Failed: ${failedCount}`);
                        // Lưu log vào database
                        try {
                            yield prisma.drivePermissionLog.create({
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
                        }
                        catch (logErr) {
                            console.error('[Auto Drive] Failed to create log:', logErr);
                            // Không throw error, tiếp tục flow
                        }
                    }
                    else {
                        console.log(`[Auto Drive] No courses with driveFileId found`);
                    }
                }
                catch (driveError) {
                    console.error('[Auto Drive] ✗ Critical error:', driveError.message);
                    // Không throw - vẫn tiếp tục gửi email
                }
            }
            else if (!google_drive_service_1.googleDriveService.isReady()) {
                console.warn('[Auto Drive] Service not ready, skipping Drive permissions');
            }
            // 6. Send Email with Links
            if (order.courseIds.length > 0 && order.user.email) {
                try {
                    // Fetch course details
                    const courses = yield prisma.course.findMany({
                        where: { id: { in: order.courseIds } },
                        select: { title: true, contentUrl: true }
                    });
                    // Filter out courses without valid links (optional)
                    const coursesWithLinks = courses.filter(c => c.contentUrl && c.contentUrl.length > 0);
                    if (coursesWithLinks.length > 0) {
                        yield (0, email_service_1.sendCourseLinks)(order.user.email, coursesWithLinks);
                    }
                }
                catch (emailErr) {
                    console.error("Failed to send course links email", emailErr);
                }
            }
            console.log(`[Payment Webhook] Successfully processed order ${order.id} for user ${order.userId}`);
            return { success: true, message: 'Payment processed successfully' };
        });
    }
}
exports.PaymentService = PaymentService;
