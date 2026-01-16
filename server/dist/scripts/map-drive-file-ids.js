"use strict";
/**
 * Script tự động map Drive File IDs vào database
 *
 * HƯỚNG DẪN SỬ DỤNG:
 * 1. Chỉnh sửa array 'mapping' bên dưới
 * 2. Thêm tất cả courses với File IDs tương ứng
 * 3. Chạy: npx ts-node scripts/map-drive-file-ids.ts
 */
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
const client_1 = require("@prisma/client");
const prisma = new client_1.PrismaClient();
// 🔧 CHỈNH SỬA PHẦN NÀY:
// Thêm mapping courseId → driveFileId cho TẤT CẢ courses
const mapping = [
// VÍ DỤ:
// {
//     courseId: 'course_toan_nguyen_quoc_chi',
//     driveFileId: '1AegKsQ19L7Ake91wS0l4MJjOtAnnbwGAJhUx-6ldJD8',
//     note: 'Toán 2K8 - Nguyễn Quốc Chí'
// },
// THÊM CÁC COURSES CỦA BẠN Ở ĐÂY:
// Copy từ Google Drive và database
];
function mapDriveFileIds() {
    return __awaiter(this, void 0, void 0, function* () {
        console.log('🚀 Bắt đầu map Drive File IDs...\n');
        if (mapping.length === 0) {
            console.warn('⚠️  CẢNH BÁO: Array mapping rỗng!');
            console.log('\n📝 Hướng dẫn:');
            console.log('1. Mở file: scripts/map-drive-file-ids.ts');
            console.log('2. Chỉnh sửa array "mapping"');
            console.log('3. Thêm courseId và driveFileId');
            console.log('4. Chạy lại script này\n');
            return false;
        }
        console.log(`📊 Sẽ update ${mapping.length} courses\n`);
        let successCount = 0;
        let failCount = 0;
        for (const item of mapping) {
            try {
                // Tìm course
                const course = yield prisma.course.findUnique({
                    where: { id: item.courseId },
                    select: { id: true, title: true, driveFileId: true }
                });
                if (!course) {
                    console.log(`❌ Course không tồn tại: ${item.courseId}`);
                    console.log(`   Note: ${item.note || 'N/A'}\n`);
                    failCount++;
                    continue;
                }
                // Update driveFileId
                yield prisma.course.update({
                    where: { id: item.courseId },
                    data: { driveFileId: item.driveFileId }
                });
                console.log(`✅ ${course.title}`);
                console.log(`   ID: ${item.courseId}`);
                console.log(`   File: ${item.driveFileId}`);
                console.log(`   Note: ${item.note || 'N/A'}\n`);
                successCount++;
            }
            catch (error) {
                console.error(`❌ Lỗi khi update ${item.courseId}:`, error.message);
                failCount++;
            }
        }
        console.log('─'.repeat(60));
        console.log(`\n📊 KẾT QUẢ:`);
        console.log(`   ✅ Thành công: ${successCount}`);
        console.log(`   ❌ Thất bại: ${failCount}`);
        console.log(`   📝 Tổng: ${mapping.length}\n`);
        // Verify
        const totalMapped = yield prisma.course.count({
            where: { driveFileId: { not: null } }
        });
        const totalCourses = yield prisma.course.count();
        console.log(`📈 THỐNG KÊ DATABASE:`);
        console.log(`   Courses có File ID: ${totalMapped}`);
        console.log(`   Courses chưa có: ${totalCourses - totalMapped}`);
        console.log(`   Tổng courses: ${totalCourses}\n`);
        if (totalMapped === totalCourses) {
            console.log('🎉 HOÀN THÀNH! Tất cả courses đã có Drive File ID!');
        }
        else {
            console.log(`⚠️  Còn ${totalCourses - totalMapped} courses chưa map`);
        }
        return successCount > 0;
    });
}
// Run
mapDriveFileIds()
    .then((success) => {
    prisma.$disconnect();
    process.exit(success ? 0 : 1);
})
    .catch((error) => {
    console.error('Fatal error:', error);
    prisma.$disconnect();
    process.exit(1);
});
