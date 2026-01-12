import { Response } from 'express';
import { PrismaClient } from '@prisma/client'; // Types are valid, please reload window to clear IDE errors
import { AuthRequest } from '../middlewares/auth.middleware';

const prisma = new PrismaClient();

export const updateLessonProgress = async (req: AuthRequest, res: Response) => {
    try {
        const userId = req.user.userId;
        const { lessonId, watchedTime, lastPosition, completed } = req.body;

        const progress = await prisma.lessonProgress.upsert({
            where: {
                userId_lessonId: { userId, lessonId }
            },
            update: {
                watchTime: watchedTime,
                lastPosition,
                completed
            },
            create: {
                userId,
                lessonId,
                watchTime: watchedTime || 0,
                lastPosition: lastPosition || 0,
                completed: completed || false
            }
        });

        // If completed, update course progress
        if (completed) {
            const lesson = await prisma.lesson.findUnique({
                where: { id: lessonId },
                select: { courseId: true }
            });

            if (lesson) {
                const totalLessons = await prisma.lesson.count({
                    where: { courseId: lesson.courseId }
                });

                const completedLessons = await prisma.lessonProgress.count({
                    where: {
                        lesson: { courseId: lesson.courseId },
                        userId,
                        completed: true
                    }
                });

                await prisma.courseProgress.upsert({
                    where: {
                        userId_courseId: { userId, courseId: lesson.courseId }
                    },
                    update: {
                        completedLessons,
                        totalLessons,
                        percentComplete: (completedLessons / totalLessons) * 100,
                        lastAccessedAt: new Date()
                    },
                    create: {
                        userId,
                        courseId: lesson.courseId,
                        completedLessons,
                        totalLessons,
                        percentComplete: (completedLessons / totalLessons) * 100
                    }
                });
            }
        }

        res.json(progress);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

export const getCourseProgress = async (req: AuthRequest, res: Response) => {
    try {
        const userId = req.user.userId;
        const courseId = req.params.courseId as string;

        const progress = await prisma.courseProgress.findUnique({
            where: {
                userId_courseId: { userId, courseId }
            }
        });

        const lessonProgress = await prisma.lessonProgress.findMany({
            where: {
                userId,
                lesson: { courseId: courseId }
            }
        });

        res.json({ progress, lessonProgress });
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};
