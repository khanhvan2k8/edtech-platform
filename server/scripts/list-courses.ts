/**
 * Script helper để list tất cả courses từ database
 * Giúp bạn biết courseId để map với Drive File IDs
 * 
 * Usage:
 *   npx ts-node scripts/list-courses.ts
 */

import { PrismaClient } from '@prisma/client';
import * as fs from 'fs';

const prisma = new PrismaClient();

async function listCourses() {
    console.log('📚 Lấy danh sách courses từ database...\n');

    try {
        const courses = await prisma.course.findMany({
            select: {
                id: true,
                title: true,
                category: true,
                driveFileId: true,
            },
            orderBy: [
                { category: 'asc' },
                { title: 'asc' }
            ]
        });

        console.log(`📊 Tìm thấy ${courses.length} courses\n`);
        console.log('─'.repeat(100));

        // Group by category
        const grouped: { [key: string]: typeof courses } = {};

        for (const course of courses) {
            if (!grouped[course.category]) {
                grouped[course.category] = [];
            }
            grouped[course.category].push(course);
        }

        // Display
        for (const [category, coursesInCategory] of Object.entries(grouped)) {
            console.log(`\n📂 ${category} (${coursesInCategory.length} courses)`);
            console.log('─'.repeat(100));

            for (const course of coursesInCategory) {
                const hasFileId = course.driveFileId ? '✅' : '❌';
                console.log(`${hasFileId} ${course.title}`);
                console.log(`   ID: ${course.id}`);
                if (course.driveFileId) {
                    console.log(`   File: ${course.driveFileId}`);
                }
                console.log('');
            }
        }

        // Generate template for map-drive-file-ids.ts
        console.log('\n📝 TEMPLATE cho map-drive-file-ids.ts:');
        console.log('─'.repeat(100));
        console.log('const mapping = [');

        for (const course of courses) {
            if (!course.driveFileId) {
                console.log(`    {`);
                console.log(`        courseId: '${course.id}',`);
                console.log(`        driveFileId: 'PASTE_FILE_ID_HERE', // ${course.title}`);
                console.log(`        note: '${course.title.substring(0, 50)}'`);
                console.log(`    },`);
            }
        }

        console.log('];');
        console.log('');

        // Export to file
        const outputPath = 'scripts/courses-list.json';
        fs.writeFileSync(
            outputPath,
            JSON.stringify(courses, null, 2)
        );
        console.log(`💾 Đã export danh sách ra: ${outputPath}\n`);

        // Stats
        const stats = {
            total: courses.length,
            mapped: courses.filter(c => c.driveFileId).length,
            unmapped: courses.filter(c => !c.driveFileId).length
        };

        console.log('📊 THỐNG KÊ:');
        console.log(`   Tổng courses: ${stats.total}`);
        console.log(`   ✅ Đã có File ID: ${stats.mapped}`);
        console.log(`   ❌ Chưa có File ID: ${stats.unmapped}`);
        console.log(`   📈 Tiến độ: ${Math.round(stats.mapped / stats.total * 100)}%\n`);

    } catch (error: any) {
        console.error('❌ Lỗi:', error.message);
        throw error;
    } finally {
        await prisma.$disconnect();
    }
}

// Run
listCourses().catch((error) => {
    console.error('Fatal error:', error);
    process.exit(1);
});
