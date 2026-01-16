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
const client_1 = require("@prisma/client");
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const prisma = new client_1.PrismaClient();
function main() {
    return __awaiter(this, void 0, void 0, function* () {
        const password = yield bcryptjs_1.default.hash('password123', 10);
        // Admin
        const admin = yield prisma.user.upsert({
            where: { email: 'admin@edtech.com' },
            update: {},
            create: {
                email: 'admin@edtech.com',
                name: 'Admin User',
                password,
                role: 'ADMIN',
            },
        });
        // Student
        const student = yield prisma.user.upsert({
            where: { email: 'student@edtech.com' },
            update: {},
            create: {
                email: 'student@edtech.com',
                name: 'Demo Student',
                password,
                role: 'STUDENT',
            },
        });
        // Courses
        const ielts = yield prisma.course.create({
            data: {
                title: 'IELTS',
                description: 'Intensive IELTS preparation.',
                price: 500000,
                category: 'IELTS',
                videoUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
            },
        });
        const thpt = yield prisma.course.create({
            data: {
                title: 'THPT',
                description: 'Trung Hoc Pho Thong review.',
                price: 200000,
                category: 'HIGH_SCHOOL',
                videoUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
            },
        });
        const tsa = yield prisma.course.create({
            data: {
                title: 'TSA',
                description: 'Thinking Skills Assessment complete guide.',
                price: 400000,
                category: 'EXAM_PREP',
                videoUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
            },
        });
        const hsa = yield prisma.course.create({
            data: {
                title: 'HSA',
                description: 'High School Assessment mastery course.',
                price: 450000,
                category: 'EXAM_PREP',
                videoUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
            },
        });
        const vact = yield prisma.course.create({
            data: {
                title: 'VACT',
                description: 'Vocational assessment and certification training.',
                price: 600000,
                category: 'CERTIFICATION',
                videoUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
            },
        });
        const spt = yield prisma.course.create({
            data: {
                title: 'SPT',
                description: 'Advanced specialized professional training.',
                price: 700000,
                category: 'PROFESSIONAL',
                videoUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
            },
        });
        console.log({ admin, student, ielts, thpt, tsa, hsa, vact, spt });
    });
}
main()
    .then(() => __awaiter(void 0, void 0, void 0, function* () {
    yield prisma.$disconnect();
}))
    .catch((e) => __awaiter(void 0, void 0, void 0, function* () {
    console.error(e);
    yield prisma.$disconnect();
    process.exit(1);
}));
