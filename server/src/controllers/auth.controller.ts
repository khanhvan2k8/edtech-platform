import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();
const JWT_SECRET = process.env.JWT_SECRET || 'supersecretkey123';

import { googleSheetService } from '../services/googleSheet.service';

export const register = async (req: Request, res: Response) => {
    const { email, username, password, name, phoneNumber } = req.body;

    try {
        // Check for existing user by email or username
        const existingUser = await prisma.user.findFirst({
            where: {
                OR: [
                    { email },
                    { username }
                ]
            }
        });

        if (existingUser) {
            return res.status(400).json({ message: 'User with this email or username already exists' });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const user = await prisma.user.create({
            data: {
                email,
                username,
                password: hashedPassword,
                name,
                phoneNumber,
                isVerified: true, // Auto-verified without OTP
                role: 'STUDENT', // Default role
                points: 0,
                balance: 0,
            },
        });

        // Log to Google Sheets
        // Note: We use setImmediate or don't await to avoid blocking response
        googleSheetService.appendUser({
            username: user.username || user.email.split('@')[0],
            email: user.email,
            name: user.name,
            phoneNumber: user.phoneNumber,
            createdAt: user.createdAt
        }).catch(err => console.error("Sheet Sync Error:", err));

        // Auto-login after registration
        const token = jwt.sign({ userId: user.id, role: user.role }, JWT_SECRET, { expiresIn: '24h' });

        res.status(201).json({
            message: 'User created successfully',
            token,
            user: { id: user.id, username: user.username, email: user.email, name: user.name, role: user.role }
        });
    } catch (error: any) {
        console.error("Register Error:", error);
        res.status(500).json({
            message: error.message || 'Server error',
            details: process.env.NODE_ENV === 'production' ? undefined : error
        });
    }
};

export const login = async (req: Request, res: Response) => {
    // identifier can be email or username
    const { identifier, password } = req.body;

    try {
        const user = await prisma.user.findFirst({
            where: {
                OR: [
                    { email: identifier },
                    { username: identifier }
                ]
            }
        });

        if (!user) {
            return res.status(400).json({ message: 'Invalid credentials' });
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(400).json({ message: 'Invalid credentials' });
        }

        const token = jwt.sign({ userId: user.id, role: user.role }, JWT_SECRET, { expiresIn: '24h' });

        res.json({ token, user: { id: user.id, username: user.username, email: user.email, name: user.name, role: user.role } });
    } catch (error) {
        console.error("Login Error:", error);
        res.status(500).json({ message: 'Server error' });
    }
};

export const getAllUsers = async (req: Request, res: Response) => {
    try {
        const users = await prisma.user.findMany({
            select: {
                id: true,
                name: true,
                email: true,
                role: true,
                createdAt: true,
                isVerified: true
            },
            orderBy: {
                createdAt: 'desc'
            }
        });
        res.json(users);
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};
