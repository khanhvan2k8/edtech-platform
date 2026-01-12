import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
    const password = await bcrypt.hash('password123', 10);

    // Admin
    const admin = await prisma.user.upsert({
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
    const student = await prisma.user.upsert({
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
    const ielts = await prisma.course.create({
        data: {
            title: 'IELTS',
            description: 'Intensive IELTS preparation.',
            price: 500000,
            category: 'IELTS',
            videoUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
        },
    });

    const thpt = await prisma.course.create({
        data: {
            title: 'THPT',
            description: 'Trung Hoc Pho Thong review.',
            price: 200000,
            category: 'HIGH_SCHOOL',
            videoUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
        },
    });

    const tsa = await prisma.course.create({
        data: {
            title: 'TSA',
            description: 'Thinking Skills Assessment complete guide.',
            price: 400000,
            category: 'EXAM_PREP',
            videoUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
        },
    });

    const hsa = await prisma.course.create({
        data: {
            title: 'HSA',
            description: 'High School Assessment mastery course.',
            price: 450000,
            category: 'EXAM_PREP',
            videoUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
        },
    });

    const vact = await prisma.course.create({
        data: {
            title: 'VACT',
            description: 'Vocational assessment and certification training.',
            price: 600000,
            category: 'CERTIFICATION',
            videoUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
        },
    });

    const spt = await prisma.course.create({
        data: {
            title: 'SPT',
            description: 'Advanced specialized professional training.',
            price: 700000,
            category: 'PROFESSIONAL',
            videoUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
        },
    });

    console.log({ admin, student, ielts, thpt, tsa, hsa, vact, spt });
}

main()
    .then(async () => {
        await prisma.$disconnect();
    })
    .catch(async (e) => {
        console.error(e);
        await prisma.$disconnect();
        process.exit(1);
    });
