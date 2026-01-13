import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import fs from 'fs';
import path from 'path';

const prisma = new PrismaClient();
const WITHDRAWAL_FILE = path.resolve(__dirname, '../../../../WITHDRAWAL_REQUESTS.md');

// Helper to append to file
const appendWithdrawalRequest = (id: string, email: string, amount: number, bankInfo: string, qrUrl: string) => {
    const line = `- [ ] ID: ${id} | User: ${email} | Amount: ${amount} | Bank: ${bankInfo} | QR: ${qrUrl}\n`;
    fs.appendFileSync(WITHDRAWAL_FILE, line, { encoding: 'utf8' });
};

// Helper to sync status from file
const syncWithdrawalStatus = async () => {
    if (!fs.existsSync(WITHDRAWAL_FILE)) return;
    const content = fs.readFileSync(WITHDRAWAL_FILE, 'utf8');
    const lines = content.split('\n');

    for (const line of lines) {
        if (line.trim().startsWith('- [x]')) {
            // Extract ID
            const match = line.match(/ID: ([a-f0-9-]+)/);
            if (match && match[1]) {
                const requestId = match[1];
                // Update DB if pending
                const request = await prisma.withdrawalRequest.findUnique({ where: { id: requestId } });
                if (request && request.status === 'PENDING') {
                    await prisma.withdrawalRequest.update({
                        where: { id: requestId },
                        data: { status: 'SUCCESS' }
                    });
                    // We should verify if transaction needs to be logged, but WithdrawalRequest is the log.
                }
            }
        }
    }
};

// 1. Get User Gamification Data (Points, Balance, Streak, Spins)
export const getGamificationProfile = async (req: Request, res: Response) => {
    try {
        await syncWithdrawalStatus(); // Sync from file
        const userId = (req as any).user.userId;
        const user = await prisma.user.findUnique({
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

        if (!user) return res.status(404).json({ message: 'User not found' });

        // Calculate Streak Status (Optional: check if streak is active today)
        // This is mainly for UI display

        res.json(user);
    } catch (error) {
        res.status(500).json({ message: 'Server error', error });
    }
};

// 2. Lucky Spin Logic
export const spinWheel = async (req: Request, res: Response) => {
    try {
        const userId = (req as any).user.userId;

        // Transaction to ensure atomicity
        const result = await prisma.$transaction(async (tx) => {
            const user = await tx.user.findUnique({ where: { id: userId } });
            if (!user || user.spinCount <= 0) {
                throw new Error('No spins available');
            }

            // Reduced spin count
            await tx.user.update({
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
            } else if (rand < 80) { // 45 + 35
                rewardValue = 200;
                message = '200 Point';
            } else if (rand < 95) { // 80 + 15
                // Mystery Gift 100-400
                rewardValue = Math.floor(Math.random() * 301) + 100;
                message = `Mystery Gift: ${rewardValue} Point`;
            } else if (rand < 98) { // 95 + 3
                rewardValue = 500;
                message = '500 Point';
            } else if (rand < 99.5) { // 98 + 1.5
                rewardValue = 1000;
                message = '1000 Point';
            } else {
                rewardValue = 10000;
                message = '10000 Point';
            }

            // Grant Reward
            await tx.user.update({
                where: { id: userId },
                data: { points: { increment: rewardValue } }
            });

            // Log History
            await tx.pointHistory.create({
                data: {
                    userId,
                    amount: rewardValue,
                    type: 'SPIN',
                    description: `Lucky Spin: ${message}`
                }
            });

            return { rewardValue, message };
        });

        res.json({ success: true, ...result });

    } catch (error: any) {
        res.status(400).json({ message: error.message || 'Spin failed' });
    }
};

// 3. Login Streak Logic (To be called on Login or separately)
// Ideally called once per day when user opens app
export const checkLoginStreak = async (userId: string) => {
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) return;

    const now = new Date();
    const lastLogin = user.lastLogin ? new Date(user.lastLogin) : null;

    // Check if new day (simple check: different date string)
    const isToday = lastLogin && lastLogin.toDateString() === now.toDateString();

    if (isToday) {
        // Already claimed for today
        return { claimed: true, streak: user.streakCount, points: 0 };
    }

    // Check if missed a day ( > 24h + end of day buffer, simplified: if difference in days > 1)
    // Actually, proper streak logic:
    // If lastLogin was yesterday (dates are consecutive), increment.
    // If lastLogin was before yesterday, reset to 1.

    let newStreak = 1;
    let pointsToAdd = 50;

    if (lastLogin) {
        const oneDayMs = 24 * 60 * 60 * 1000;
        // Reset time part to compare dates only
        const lastDate = new Date(lastLogin.toDateString()); // Midnight of last login
        const todayDate = new Date(now.toDateString()); // Midnight of today

        const diffDays = Math.round((todayDate.getTime() - lastDate.getTime()) / oneDayMs);

        if (diffDays === 1) {
            // Consecutive day
            newStreak = user.streakCount + 1;
            pointsToAdd = 100; // Day 2+ is 100
        } else {
            // Missed a day or more
            newStreak = 1;
            pointsToAdd = 50; // Reset to Day 1
        }
    } else {
        // First ever login
        newStreak = 1;
        pointsToAdd = 50;
    }

    // Update User
    await prisma.user.update({
        where: { id: userId },
        data: {
            lastLogin: now,
            streakCount: newStreak,
            points: { increment: pointsToAdd }
        }
    });

    // Log Point History
    await prisma.pointHistory.create({
        data: {
            userId,
            amount: pointsToAdd,
            type: 'STREAK',
            description: `Daily Login Day ${newStreak}`
        }
    });

    // Check 30 Day Milestone
    if (newStreak % 30 === 0) {
        // Grant Voucher
        const voucherCode = `STREAK30_${userId.substring(0, 4)}_${Date.now().toString().substring(8)}`;
        await prisma.voucher.create({
            data: {
                code: voucherCode,
                value: 20000,
                userId: userId,
                expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) // 30 days
            }
        });
        // Log?
    }

    return { claimed: false, streak: newStreak, points: pointsToAdd };
};

// 4. Withdrawal System
export const requestWithdrawal = async (req: Request, res: Response) => {
    try {
        const userId = (req as any).user.userId;
        const { amount, bankName, bankAccount, qrUrl } = req.body;

        if (amount < 10000) {
            return res.status(400).json({ message: 'Minimum withdrawal is 10,000 VND' });
        }

        const user = await prisma.user.findUnique({
            where: { id: userId },
            include: { orders: { where: { status: 'PAID' } } }
        });

        if (!user) return res.status(404).json({ message: 'User not found' });

        if (user.balance < amount) {
            return res.status(400).json({ message: 'Insufficient balance' });
        }

        // Check First Withdrawal Rule: Must have at least 1 paid order
        const withdrawals = await prisma.withdrawalRequest.count({ where: { userId } });
        if (withdrawals === 0) {
            if (user.orders.length === 0) {
                return res.status(400).json({ message: 'First withdrawal requires at least 1 purchased course.' });
            }
        }

        // Process Request
        const request = await prisma.$transaction(async (tx) => {
            // Deduct balance
            await tx.user.update({
                where: { id: userId },
                data: { balance: { decrement: amount } }
            });

            // Create Request
            return await tx.withdrawalRequest.create({
                data: {
                    userId,
                    amount,
                    bankName: bankName || 'Bank',
                    bankAccount: bankAccount || 'N/A',
                    status: 'PENDING'
                }
            });
        });

        // Write to Admin File for Processing
        try {
            if (!fs.existsSync(WITHDRAWAL_FILE)) {
                fs.writeFileSync(WITHDRAWAL_FILE, '# Withdrawal Requests\nFormat: - [Status] ID | User | Amount | Bank | QR\n\n');
            }
            appendWithdrawalRequest(request.id, user.email, amount, `${bankName} - ${bankAccount}`, qrUrl || 'No QR Provided');
        } catch (e) {
            console.error("Failed to write to local file", e);
        }

        res.json({ message: 'Withdrawal request submitted. Admin will process shortly.' });

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

// 5. Convert Points to Balance
export const convertPoints = async (req: Request, res: Response) => {
    const { points } = req.body;
    const userId = (req as any).user.userId;

    // Rate: 1000 Points = 1000 VND -> 1 Point = 1 VND.
    const RATE = 1;

    try {
        const user = await prisma.user.findUnique({ where: { id: userId } });
        if (!user || user.points < points) {
            return res.status(400).json({ message: 'Insufficient points' });
        }

        const cashAmount = points * RATE;

        await prisma.$transaction(async (tx) => {
            await tx.user.update({
                where: { id: userId },
                data: {
                    points: { decrement: points },
                    balance: { increment: cashAmount }
                }
            });

            await tx.pointHistory.create({
                data: {
                    userId,
                    amount: -points,
                    type: 'CONVERT',
                    description: `Converted to ${cashAmount} VND`
                }
            });
        });

        res.json({ message: 'Conversion successful', addedBalance: cashAmount });
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};
