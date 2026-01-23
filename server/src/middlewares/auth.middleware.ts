import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'supersecretkey123';

export interface AuthRequest extends Request {
    user?: any;
}

export const authenticateToken = (req: AuthRequest, res: Response, next: NextFunction) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
        return res.status(401).json({ message: 'Authentication required' });
    }

    jwt.verify(token, JWT_SECRET, (err: any, user: any) => {
        if (err) {
            return res.status(403).json({ message: 'Invalid token' });
        }
        const normalizedUser = user ? { ...user } : undefined;
        if (normalizedUser) {
            if (normalizedUser.userId && !normalizedUser.id) normalizedUser.id = normalizedUser.userId;
            if (normalizedUser.id && !normalizedUser.userId) normalizedUser.userId = normalizedUser.id;
        }
        req.user = normalizedUser;
        next();
    });
};

export const optionalAuthenticateToken = (req: AuthRequest, _res: Response, next: NextFunction) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
        return next();
    }

    jwt.verify(token, JWT_SECRET, (_err: any, user: any) => {
        const normalizedUser = user ? { ...user } : undefined;
        if (normalizedUser) {
            if (normalizedUser.userId && !normalizedUser.id) normalizedUser.id = normalizedUser.userId;
            if (normalizedUser.id && !normalizedUser.userId) normalizedUser.userId = normalizedUser.id;
        }
        req.user = normalizedUser;
        next();
    });
};

export const isAdmin = (req: AuthRequest, res: Response, next: NextFunction) => {
    if (req.user && req.user.role === 'ADMIN') {
        next();
    } else {
        res.status(403).json({ message: 'Admin access required' });
    }
}
