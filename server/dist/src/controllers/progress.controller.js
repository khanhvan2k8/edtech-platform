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
Object.defineProperty(exports, "__esModule", { value: true });
exports.getCourseProgress = exports.updateLessonProgress = void 0;
const client_1 = require("@prisma/client"); // Types are valid, please reload window to clear IDE errors
const prisma = new client_1.PrismaClient();
const updateLessonProgress = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const userId = req.user.userId;
        const { lessonId, watchedTime, lastPosition, completed } = req.body;
        const progress = yield prisma.lessonProgress.upsert({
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
            const lesson = yield prisma.lesson.findUnique({
                where: { id: lessonId },
                select: { courseId: true }
            });
            if (lesson) {
                const totalLessons = yield prisma.lesson.count({
                    where: { courseId: lesson.courseId }
                });
                const completedLessons = yield prisma.lessonProgress.count({
                    where: {
                        lesson: { courseId: lesson.courseId },
                        userId,
                        completed: true
                    }
                });
                yield prisma.courseProgress.upsert({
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
    }
    catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
});
exports.updateLessonProgress = updateLessonProgress;
const getCourseProgress = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const userId = req.user.userId;
        const courseId = req.params.courseId;
        const progress = yield prisma.courseProgress.findUnique({
            where: {
                userId_courseId: { userId, courseId }
            }
        });
        const lessonProgress = yield prisma.lessonProgress.findMany({
            where: {
                userId,
                lesson: { courseId: courseId }
            }
        });
        res.json({ progress, lessonProgress });
    }
    catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
});
exports.getCourseProgress = getCourseProgress;
