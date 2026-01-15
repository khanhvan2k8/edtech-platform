import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client'; // Types are valid, please reload window to clear IDE errors
import { AuthRequest } from '../middlewares/auth.middleware';

const prisma = new PrismaClient();

export const getCourses = async (req: Request, res: Response) => {
    try {
        const { category } = req.query;
        const where: any = category ? { category: String(category) } : {};
        // Only fetch main courses (level 2) which have no parent.
        // The children (level 3) will be included.
        where.parentId = null;

        const courses = await prisma.course.findMany({
            where,
            include: { children: { orderBy: { createdAt: 'asc' } } },
            orderBy: { createdAt: 'desc' },
        });
        res.json(courses);
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};

export const getCourseById = async (req: Request, res: Response) => {
    try {
        const id = req.params.id as string;
        const course = await prisma.course.findUnique({
            where: { id },
        });
        if (!course) return res.status(404).json({ message: 'Course not found' });
        res.json(course);
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};

export const createCourse = async (req: AuthRequest, res: Response) => {
    try {
        const { title, description, price, category, thumbnail, videoUrl } = req.body;

        // Simple validation
        if (!title || !price || !category) {
            return res.status(400).json({ message: 'Missing required fields' });
        }

        const course = await prisma.course.create({
            data: {
                title,
                description,
                price: parseFloat(price),
                category,
                thumbnail,
                videoUrl,
            },
        });
        res.status(201).json(course);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

export const updateCourse = async (req: AuthRequest, res: Response) => {
    try {
        const { id } = req.params as { id: string };
        const { title, description, price, category, thumbnail, videoUrl, contentUrl } = req.body;

        const course = await prisma.course.update({
            where: { id },
            data: {
                title,
                description,
                price: price ? parseFloat(price) : undefined,
                category,
                thumbnail,
                videoUrl,
                contentUrl,
            },
        });
        res.json(course);
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};

export const getMyEnrollments = async (req: AuthRequest, res: Response) => {
    try {
        const userId = req.user.userId;
        const enrollments = await prisma.enrollment.findMany({
            where: { userId },
            include: { course: true }
        });
        res.json(enrollments);
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
}
