/**
 * Script đồng bộ dữ liệu từ Google Drive Folder về Database
 * CÓ CHỨC NĂNG TỰ ĐỘNG PHÂN LOẠI (THPT, TSA, HSA, OTHER)
 */

import { google } from 'googleapis';
import { PrismaClient } from '@prisma/client';
import * as fs from 'fs';
import * as path from 'path';

const prisma = new PrismaClient();

// CONFIG
const FOLDER_ID = '1Rt_AJnZ8gZ6jb7E7jzHaQwZOInqtuLp7';
const CREDENTIALS_PATH = path.join(__dirname, '../credentials/google-drive-sa.json');

// Setup Google Drive Auth
const auth = new google.auth.GoogleAuth({
    keyFile: CREDENTIALS_PATH,
    scopes: ['https://www.googleapis.com/auth/drive'],
});
const drive = google.drive({ version: 'v3', auth });

// Helper: Normalize string for comparison
function normalize(str: string): string {
    return str.toLowerCase()
        .normalize("NFD").replace(/[\u0300-\u036f]/g, "") // remove accents
        .replace(/\.[^/.]+$/, "") // remove extension
        .replace(/[^a-z0-9]/g, ""); // remove special chars
}

// Helper: Phân loại khóa học dựa trên tên
// Helper: Phân loại khóa học dựa trên tên
function detectCategory(name: string): string {
    const n = name.toUpperCase();
    const normalizeN = normalize(name).toUpperCase();

    // 1. Đánh giá tư duy (TSA) - Thêm DPAD, DGTD, IPCLASS
    if (n.includes('TSA') || n.includes('TƯ DUY') || n.includes('BÁCH KHOA') || n.includes('HUST') ||
        n.includes('DPAD') || n.includes('DGTD') || n.includes('IPCLASS') || n.includes('IP CLASS')) {
        return 'TSA';
    }

    // 2. Đánh giá năng lực (HSA) - Quốc gia
    if (n.includes('HSA') || n.includes('ĐGNL') || n.includes('NĂNG LỰC') || n.includes('APT') || n.includes('VNU') || normalizeN.includes('DGNL')) {
        return 'HSA';
    }

    // 3. CASIO (Thủ thuật máy tính)
    if (n.includes('CASIO') || normalizeN.includes('MAY TINH CAM TAY')) {
        return 'CASIO';
    }

    // 4. Mặc định là THPT (Gom tất cả các trường hợp còn lại)
    return 'THPT';
}

async function syncDrive() {
    console.log('🚀 BẮT ĐẦU ĐỒNG BỘ VÀ PHÂN LOẠI KHÓA HỌC (THPT, TSA, HSA)\n');
    console.log(`📂 Folder ID: ${FOLDER_ID}`);

    try {
        // 1. Lấy danh sách file từ Drive
        console.log('1️⃣  Đang quét file trên Google Drive...');
        let driveFiles: any[] = [];
        let pageToken = undefined;

        do {
            const res: any = await drive.files.list({
                q: `'${FOLDER_ID}' in parents and trashed = false`,
                fields: 'nextPageToken, files(id, name, webViewLink)',
                pageSize: 1000,
                pageToken: pageToken
            });

            if (res.data.files) {
                driveFiles.push(...res.data.files);
            }
            pageToken = res.data.nextPageToken;
        } while (pageToken);

        console.log(`   ✓ Tìm thấy ${driveFiles.length} files trong folder.`);

        // 2. Lấy danh sách Course từ DB
        console.log('2️⃣  Đang lấy danh sách khóa học trên Web...');
        const dbCourses = await prisma.course.findMany();
        console.log(`   ✓ Tìm thấy ${dbCourses.length} khóa học trong DB.`);

        // 3. Xử lý đồng bộ
        console.log('\n3️⃣  Bắt đầu xử lý đồng bộ & phân loại...');

        let created = 0;
        let updated = 0;
        let deleted = 0;

        const driveMap = new Map();
        driveFiles.forEach(f => driveMap.set(normalize(f.name), f));

        const dbMap = new Map();
        dbCourses.forEach(c => dbMap.set(normalize(c.title), c));

        // A. Xử lý Files trên Drive (Update hoặc Create)
        for (const file of driveFiles) {
            const normalizedName = normalize(file.name);
            const rawName = file.name.replace(/\.[^/.]+$/, ""); // Name without extension
            const category = detectCategory(rawName);

            if (dbMap.has(normalizedName)) {
                // MATCH -> Update Category & Drive ID
                const course = dbMap.get(normalizedName);

                // Luôn cập nhật lại category để đảm bảo đúng phân loại mới
                await prisma.course.update({
                    where: { id: course.id },
                    data: {
                        driveFileId: file.id,
                        contentUrl: file.webViewLink,
                        category: category // Cập nhật lại phân loại
                    }
                });
                console.log(`   🔄 UPDATED: [${category}] ${rawName}`);
                updated++;
                dbMap.delete(normalizedName);
            } else {
                // NO MATCH -> Create w/ Category
                await prisma.course.create({
                    data: {
                        title: rawName,
                        description: `Tài liệu luyện thi: ${rawName}`,
                        price: 39000, // Giá cũ theo yêu cầu
                        category: category,
                        driveFileId: file.id,
                        contentUrl: file.webViewLink,
                        thumbnail: 'https://placehold.co/600x400/png?text=' + encodeURIComponent(category)
                    }
                });
                console.log(`   ➕ CREATED: [${category}] ${rawName}`);
                created++;
            }
        }

        // B. Xử lý Courses còn thừa trong DB (Delete)
        // (Theo yêu cầu: Khóa nào không có trong file thì xóa bỏ)
        if (dbMap.size > 0) {
            console.log(`\n⚠️ Phát hiện ${dbMap.size} khóa học không còn file trên Drive...`);

            for (const [key, course] of dbMap) {
                try {
                    // Xóa enrollments liên quan trước
                    await prisma.enrollment.deleteMany({ where: { courseId: course.id } });
                    await prisma.lesson.deleteMany({ where: { courseId: course.id } });

                    // Xóa course
                    await prisma.course.delete({ where: { id: course.id } });
                    console.log(`   🗑️ DELETED: ${course.title}`);
                    deleted++;
                } catch (err: any) {
                    console.error(`   ❌ Failed to delete ${course.title}: ${err.message}`);
                }
            }
        }

        // Summary
        console.log('\n' + '─'.repeat(50));
        console.log('🎉 ĐỒNG BỘ HOÀN TẤT!');
        console.log(`   ➕ Thêm mới: ${created}`);
        console.log(`   🔄 Cập nhật: ${updated}`);
        console.log(`   🗑️ Đã xóa:   ${deleted}`);
        console.log('─'.repeat(50));

    } catch (error: any) {
        console.error('\n❌ LỖI:', error.message);
    } finally {
        await prisma.$disconnect();
    }
}

syncDrive();
