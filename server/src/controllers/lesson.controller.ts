import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client'; // Types generated, IDE may need reload
import { AuthRequest } from '../middlewares/auth.middleware';

const prisma = new PrismaClient();

export const getLessonsByCourse = async (req: Request, res: Response) => {
    try {
        const courseId = req.params.courseId as string;
        const lessons = await prisma.lesson.findMany({
            where: { courseId },
            orderBy: { order: 'asc' },
        });
        res.json(lessons);
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};

export const createLesson = async (req: AuthRequest, res: Response) => {
    try {
        const { courseId, title, description, videoUrl, duration, order } = req.body;

        if (!courseId || !title || order === undefined) {
            return res.status(400).json({ message: 'Missing required fields' });
        }

        const lesson = await prisma.lesson.create({
            data: {
                courseId,
                title,
                description,
                videoUrl,
                duration: duration ? parseInt(duration) : null,
                order: parseInt(order),
            },
        });
        res.status(201).json(lesson);
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};

export const updateLesson = async (req: AuthRequest, res: Response) => {
    try {
        const id = req.params.id as string;
        const { title, description, videoUrl, duration, order } = req.body;

        const lesson = await prisma.lesson.update({
            where: { id },
            data: {
                title,
                description,
                videoUrl,
                duration: duration ? parseInt(duration) : undefined,
                order: order !== undefined ? parseInt(order) : undefined,
            },
        });
        res.json(lesson);
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};

export const deleteLesson = async (req: AuthRequest, res: Response) => {
    try {
        const id = req.params.id as string;
        await prisma.lesson.delete({ where: { id } });
        res.json({ message: 'Lesson deleted' });
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};
