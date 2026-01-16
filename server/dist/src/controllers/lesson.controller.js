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
exports.deleteLesson = exports.updateLesson = exports.createLesson = exports.getLessonsByCourse = void 0;
const client_1 = require("@prisma/client"); // Types generated, IDE may need reload
const prisma = new client_1.PrismaClient();
const getLessonsByCourse = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const courseId = req.params.courseId;
        const lessons = yield prisma.lesson.findMany({
            where: { courseId },
            orderBy: { order: 'asc' },
        });
        res.json(lessons);
    }
    catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
});
exports.getLessonsByCourse = getLessonsByCourse;
const createLesson = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { courseId, title, description, videoUrl, duration, order } = req.body;
        if (!courseId || !title || order === undefined) {
            return res.status(400).json({ message: 'Missing required fields' });
        }
        const lesson = yield prisma.lesson.create({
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
    }
    catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
});
exports.createLesson = createLesson;
const updateLesson = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const id = req.params.id;
        const { title, description, videoUrl, duration, order } = req.body;
        const lesson = yield prisma.lesson.update({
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
    }
    catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
});
exports.updateLesson = updateLesson;
const deleteLesson = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const id = req.params.id;
        yield prisma.lesson.delete({ where: { id } });
        res.json({ message: 'Lesson deleted' });
    }
    catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
});
exports.deleteLesson = deleteLesson;
