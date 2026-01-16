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
exports.getMyEnrollments = exports.updateCourse = exports.createCourse = exports.getCourseById = exports.getCourses = void 0;
const client_1 = require("@prisma/client"); // Types are valid, please reload window to clear IDE errors
const prisma = new client_1.PrismaClient();
const getCourses = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { category } = req.query;
        const where = category ? { category: String(category) } : {};
        // Only fetch main courses (level 2) which have no parent.
        // The children (level 3) will be included.
        where.parentId = null;
        const courses = yield prisma.course.findMany({
            where,
            include: { children: { orderBy: { createdAt: 'asc' } } },
            orderBy: { createdAt: 'desc' },
        });
        res.json(courses);
    }
    catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
});
exports.getCourses = getCourses;
const getCourseById = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const id = req.params.id;
        const course = yield prisma.course.findUnique({
            where: { id },
        });
        if (!course)
            return res.status(404).json({ message: 'Course not found' });
        res.json(course);
    }
    catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
});
exports.getCourseById = getCourseById;
const createCourse = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { title, description, price, category, thumbnail, videoUrl } = req.body;
        // Simple validation
        if (!title || !price || !category) {
            return res.status(400).json({ message: 'Missing required fields' });
        }
        const course = yield prisma.course.create({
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
    }
    catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
});
exports.createCourse = createCourse;
const updateCourse = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { id } = req.params;
        const { title, description, price, category, thumbnail, videoUrl, contentUrl } = req.body;
        const course = yield prisma.course.update({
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
    }
    catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
});
exports.updateCourse = updateCourse;
const getMyEnrollments = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const userId = req.user.userId;
        const enrollments = yield prisma.enrollment.findMany({
            where: { userId },
            include: { course: true }
        });
        res.json(enrollments);
    }
    catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
});
exports.getMyEnrollments = getMyEnrollments;
