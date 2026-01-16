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
exports.convertPoints = exports.requestWithdrawal = exports.checkLoginStreak = exports.dailyCheckIn = exports.spinWheel = exports.getGamificationProfile = void 0;
const client_1 = require("@prisma/client");
const fs_1 = __importDefault(require("fs"));
const path_1 = __importDefault(require("path"));
const prisma = new client_1.PrismaClient();
const WITHDRAWAL_FILE = path_1.default.resolve(__dirname, '../../../../WITHDRAWAL_REQUESTS.md');
// Helper to append to file
const appendWithdrawalRequest = (id, email, amount, bankInfo, qrUrl) => {
    const line = `- [ ] ID: ${id} | User: ${email} | Amount: ${amount} | Bank: ${bankInfo} | QR: ${qrUrl}\n`;
    fs_1.default.appendFileSync(WITHDRAWAL_FILE, line, { encoding: 'utf8' });
};
// Helper to sync status from file
const syncWithdrawalStatus = () => __awaiter(void 0, void 0, void 0, function* () {
    if (!fs_1.default.existsSync(WITHDRAWAL_FILE))
        return;
    const content = fs_1.default.readFileSync(WITHDRAWAL_FILE, 'utf8');
    const lines = content.split('\n');
    for (const line of lines) {
        if (line.trim().startsWith('- [x]')) {
            // Extract ID
            const match = line.match(/ID: ([a-f0-9-]+)/);
            if (match && match[1]) {
                const requestId = match[1];
                // Update DB if pending
                const request = yield prisma.withdrawalRequest.findUnique({ where: { id: requestId } });
                if (request && request.status === 'PENDING') {
                    yield prisma.withdrawalRequest.update({
                        where: { id: requestId },
                        data: { status: 'SUCCESS' }
                    });
                    // We should verify if transaction needs to be logged, but WithdrawalRequest is the log.
                }
            }
        }
    }
});
// 1. Get User Gamification Data (Points, Balance, Streak, Spins)
const getGamificationProfile = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        yield syncWithdrawalStatus(); // Sync from file
        const userId = req.user.userId;
        const user = yield prisma.user.findUnique({
            where: { id: userId },
            select: {
                points: true,
                balance: true,
                spinCount: true,
                streakCount: true,
                lastLogin: true,
                pointHistory: {
                    orderBy: { createdAt: 'desc' },
                    take: 10
                }
            }
        });
        if (!user)
            return res.status(404).json({ message: 'User not found' });
        // Calculate Streak Status (Optional: check if streak is active today)
        // This is mainly for UI display
        res.json(user);
    }
    catch (error) {
        res.status(500).json({ message: 'Server error', error });
    }
});
exports.getGamificationProfile = getGamificationProfile;
// 2. Lucky Spin Logic
const spinWheel = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const userId = req.user.userId;
        // Transaction to ensure atomicity
        const result = yield prisma.$transaction((tx) => __awaiter(void 0, void 0, void 0, function* () {
            const user = yield tx.user.findUnique({ where: { id: userId } });
            if (!user || user.spinCount <= 0) {
                throw new Error('No spins available');
            }
            // Reduced spin count
            yield tx.user.update({
                where: { id: userId },
                data: { spinCount: { decrement: 1 } }
            });
            // Calculate Reward
            // Probabilities:
            // 100 pts: 45%
            // 200 pts: 35%
            // Mystery (100-400): 15%
            // 500 pts: 3%
            // 1000 pts: 1.5%
            // 10000 pts: 0.5%
            const rand = Math.random() * 100;
            let rewardType = 'POINT';
            let rewardValue = 0;
            let message = '';
            if (rand < 45) {
                rewardValue = 100;
                message = '100 Point';
            }
            else if (rand < 80) { // 45 + 35
                rewardValue = 200;
                message = '200 Point';
            }
            else if (rand < 95) { // 80 + 15
                // Mystery Gift 100-400
                rewardValue = Math.floor(Math.random() * 301) + 100;
                message = `Mystery Gift: ${rewardValue} Point`;
            }
            else if (rand < 98) { // 95 + 3
                rewardValue = 500;
                message = '500 Point';
            }
            else if (rand < 99.5) { // 98 + 1.5
                rewardValue = 1000;
                message = '1000 Point';
            }
            else {
                rewardValue = 10000;
                message = '10000 Point';
            }
            // Grant Reward
            yield tx.user.update({
                where: { id: userId },
                data: { points: { increment: rewardValue } }
            });
            // Log History
            yield tx.pointHistory.create({
                data: {
                    userId,
                    amount: rewardValue,
                    type: 'SPIN',
                    description: `Lucky Spin: ${message}`
                }
            });
            return { rewardValue, message };
        }));
        res.json(Object.assign({ success: true }, result));
    }
    catch (error) {
        res.status(400).json({ message: error.message || 'Spin failed' });
    }
});
exports.spinWheel = spinWheel;
// 3. Login Streak Logic (Combined Controller + Logic)
const dailyCheckIn = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const userId = req.user.userId;
        const user = yield prisma.user.findUnique({ where: { id: userId } });
        if (!user)
            return res.status(404).json({ message: 'User not found' });
        const now = new Date();
        // Convert to local time string for comparison (Asia/Ho_Chi_Minh) to ensure daily reset happens correctly
        const lastLogin = user.lastLogin ? new Date(user.lastLogin) : null;
        // Simple day comparison
        const isToday = lastLogin && lastLogin.toDateString() === now.toDateString();
        if (isToday) {
            return res.json({ claimed: true, streak: user.streakCount, points: 0, message: 'Already checked in today' });
        }
        let newStreak = 1;
        let pointsToAdd = 50;
        if (lastLogin) {
            const oneDayMs = 24 * 60 * 60 * 1000;
            const lastDate = new Date(lastLogin.toDateString());
            const todayDate = new Date(now.toDateString());
            const diffDays = Math.round((todayDate.getTime() - lastDate.getTime()) / oneDayMs);
            if (diffDays === 1) {
                newStreak = user.streakCount + 1;
                pointsToAdd = 100;
            }
            else {
                newStreak = 1;
                pointsToAdd = 50;
            }
        }
        // Check for 10-day spin bonus
        let bonusSpins = 0;
        if (newStreak > 0 && newStreak % 10 === 0) {
            bonusSpins = 1;
        }
        // Update User
        yield prisma.user.update({
            where: { id: userId },
            data: {
                lastLogin: now,
                streakCount: newStreak,
                points: { increment: pointsToAdd },
                spinCount: { increment: bonusSpins }
            }
        });
        // Log Point History
        yield prisma.pointHistory.create({
            data: {
                userId,
                amount: pointsToAdd,
                type: 'STREAK',
                description: `Daily Login Day ${newStreak}`
            }
        });
        if (bonusSpins > 0) {
            yield prisma.pointHistory.create({
                data: {
                    userId,
                    amount: 0,
                    type: 'BONUS',
                    description: `Streak ${newStreak} Days Bonus: +1 Spin`
                }
            });
        }
        // Check 30 Day Milestone
        if (newStreak % 30 === 0) {
            const voucherCode = `STREAK30_${userId.substring(0, 4)}_${Date.now().toString().substring(8)}`;
            yield prisma.voucher.create({
                data: {
                    code: voucherCode,
                    value: 20000,
                    userId: userId,
                    expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
                }
            });
        }
        return res.json({ claimed: false, streak: newStreak, points: pointsToAdd, bonusSpins });
    }
    catch (error) {
        console.error("Check-in error:", error);
        res.status(500).json({ message: 'Server error check-in' });
    }
});
exports.dailyCheckIn = dailyCheckIn;
// Keep old function for backward compatibility if used elsewhere, although likely unused
const checkLoginStreak = (userId) => __awaiter(void 0, void 0, void 0, function* () {
    return { claimed: true };
});
exports.checkLoginStreak = checkLoginStreak;
// 4. Withdrawal System
const requestWithdrawal = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const userId = req.user.userId;
        const { amount, bankName, bankAccount, qrUrl } = req.body;
        if (amount < 10000) {
            return res.status(400).json({ message: 'Minimum withdrawal is 10,000 VND' });
        }
        const user = yield prisma.user.findUnique({
            where: { id: userId },
            include: { orders: { where: { status: 'PAID' } } }
        });
        if (!user)
            return res.status(404).json({ message: 'User not found' });
        if (user.balance < amount) {
            return res.status(400).json({ message: 'Insufficient balance' });
        }
        // Check First Withdrawal Rule: Must have at least 1 paid order
        const withdrawals = yield prisma.withdrawalRequest.count({ where: { userId } });
        if (withdrawals === 0) {
            if (user.orders.length === 0) {
                return res.status(400).json({ message: 'First withdrawal requires at least 1 purchased course.' });
            }
        }
        // Process Request
        const request = yield prisma.$transaction((tx) => __awaiter(void 0, void 0, void 0, function* () {
            // Deduct balance
            yield tx.user.update({
                where: { id: userId },
                data: { balance: { decrement: amount } }
            });
            // Create Request
            return yield tx.withdrawalRequest.create({
                data: {
                    userId,
                    amount,
                    bankName: bankName || 'Bank',
                    bankAccount: bankAccount || 'N/A',
                    status: 'PENDING'
                }
            });
        }));
        // Write to Admin File for Processing
        try {
            if (!fs_1.default.existsSync(WITHDRAWAL_FILE)) {
                fs_1.default.writeFileSync(WITHDRAWAL_FILE, '# Withdrawal Requests\nFormat: - [Status] ID | User | Amount | Bank | QR\n\n');
            }
            appendWithdrawalRequest(request.id, user.email, amount, `${bankName} - ${bankAccount}`, qrUrl || 'No QR Provided');
        }
        catch (e) {
            console.error("Failed to write to local file", e);
        }
        res.json({ message: 'Withdrawal request submitted. Admin will process shortly.' });
    }
    catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
});
exports.requestWithdrawal = requestWithdrawal;
// 5. Convert Points to Balance
const convertPoints = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { points } = req.body;
    const userId = req.user.userId;
    // Rate: 1000 Points = 1000 VND -> 1 Point = 1 VND.
    const RATE = 1;
    try {
        const user = yield prisma.user.findUnique({ where: { id: userId } });
        if (!user || user.points < points) {
            return res.status(400).json({ message: 'Insufficient points' });
        }
        const cashAmount = points * RATE;
        yield prisma.$transaction((tx) => __awaiter(void 0, void 0, void 0, function* () {
            yield tx.user.update({
                where: { id: userId },
                data: {
                    points: { decrement: points },
                    balance: { increment: cashAmount }
                }
            });
            yield tx.pointHistory.create({
                data: {
                    userId,
                    amount: -points,
                    type: 'CONVERT',
                    description: `Converted to ${cashAmount} VND`
                }
            });
        }));
        res.json({ message: 'Conversion successful', addedBalance: cashAmount });
    }
    catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
});
exports.convertPoints = convertPoints;
