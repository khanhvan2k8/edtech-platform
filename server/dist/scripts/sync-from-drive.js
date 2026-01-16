"use strict";
/**
 * Script đồng bộ dữ liệu từ Google Drive Folder về Database
 *
 * Logic:
 * 1. Lấy danh sách file trong Drive Folder
 * 2. Lấy danh sách Course trong Database
 * 3. Match theo tên (chính xác hoặc tương đối)
 * 4. Actions:
 *    - Match -> Update driveFileId
 *    - File có, DB không -> Create Course
 *    - DB có, File không -> Delete Course
 */
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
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
const googleapis_1 = require("googleapis");
const client_1 = require("@prisma/client");
const path = __importStar(require("path"));
const prisma = new client_1.PrismaClient();
// CONFIG
const FOLDER_ID = '1Rt_AJnZ8gZ6jb7E7jzHaQwZOInqtuLp7';
const CREDENTIALS_PATH = path.join(__dirname, '../credentials/google-drive-sa.json');
// Setup Google Drive Auth
const auth = new googleapis_1.google.auth.GoogleAuth({
    keyFile: CREDENTIALS_PATH,
    scopes: ['https://www.googleapis.com/auth/drive'],
});
const drive = googleapis_1.google.drive({ version: 'v3', auth });
// Helper: Normalize string for comparison
function normalize(str) {
    return str.toLowerCase()
        .normalize("NFD").replace(/[\u0300-\u036f]/g, "") // remove accents
        .replace(/\.[^/.]+$/, "") // remove extension
        .replace(/[^a-z0-9]/g, ""); // remove special chars
}
function syncDrive() {
    return __awaiter(this, void 0, void 0, function* () {
        console.log('🚀 BẮT ĐẦU ĐỒNG BỘ GOOGLE DRIVE -> WEB\n');
        console.log(`📂 Folder ID: ${FOLDER_ID}`);
        try {
            // 1. Lấy danh sách file từ Drive
            console.log('1️⃣  Đang quét file trên Google Drive...');
            let driveFiles = [];
            let pageToken = undefined;
            do {
                const res = yield drive.files.list({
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
            const dbCourses = yield prisma.course.findMany();
            console.log(`   ✓ Tìm thấy ${dbCourses.length} khóa học trong DB.`);
            // 3. Xử lý đồng bộ
            console.log('\n3️⃣  Bắt đầu xử lý đồng bộ...');
            // Track stats
            let created = 0;
            let updated = 0;
            let deleted = 0;
            // Map để tracking
            const driveMap = new Map();
            driveFiles.forEach(f => driveMap.set(normalize(f.name), f));
            const dbMap = new Map();
            dbCourses.forEach(c => dbMap.set(normalize(c.title), c));
            // A. Xử lý Files trên Drive (Update hoặc Create)
            for (const file of driveFiles) {
                const normalizedName = normalize(file.name);
                const rawName = file.name.replace(/\.[^/.]+$/, ""); // Name without extension
                if (dbMap.has(normalizedName)) {
                    // MATCH -> Update
                    const course = dbMap.get(normalizedName);
                    if (course.driveFileId !== file.id) {
                        yield prisma.course.update({
                            where: { id: course.id },
                            data: {
                                driveFileId: file.id,
                                contentUrl: file.webViewLink
                            }
                        });
                        console.log(`   🔄 UPDATED: ${rawName}`);
                        updated++;
                    }
                    // Đánh dấu đã xử lý
                    dbMap.delete(normalizedName);
                }
                else {
                    // NO MATCH -> Create
                    yield prisma.course.create({
                        data: {
                            title: rawName,
                            description: `Tài liệu khóa học: ${rawName}`,
                            price: 39000, // Giá mặc định
                            category: 'Khóa học 2026',
                            driveFileId: file.id,
                            contentUrl: file.webViewLink,
                            thumbnail: 'https://placehold.co/600x400/png' // Placeholder image
                        }
                    });
                    console.log(`   ➕ CREATED: ${rawName}`);
                    created++;
                }
            }
            // B. Xử lý Courses còn thừa trong DB (Delete)
            // Những course còn lại trong dbMap là những course không tìm thấy file tương ứng
            if (dbMap.size > 0) {
                console.log(`\n⚠️ Phát hiện ${dbMap.size} khóa học không có file trên Drive...`);
                for (const [key, course] of dbMap) {
                    // Chỉ xóa nếu user yêu cầu "khóa nào không có thì xóa bỏ"
                    // Để an toàn, tôi sẽ backup ra file log trước khi xóa
                    // Nhưng theo lệnh "xóa bỏ", tôi sẽ xóa.
                    // Cần xóa ràng buộc trước (Enrollment, Lesson, etc.)
                    // Để đơn giản, tôi dùng deleteMany cho relations nếu cần, 
                    // hoặc chỉ xóa Course nếu cascade setup (Prisma thường ko default cascade)
                    try {
                        // Xóa enrollments liên quan
                        yield prisma.enrollment.deleteMany({ where: { courseId: course.id } });
                        // Xóa lessons
                        yield prisma.lesson.deleteMany({ where: { courseId: course.id } });
                        // Xóa course
                        yield prisma.course.delete({ where: { id: course.id } });
                        console.log(`   🗑️ DELETED: ${course.title}`);
                        deleted++;
                    }
                    catch (err) {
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
        }
        catch (error) {
            console.error('\n❌ LỖI LỚN:', error.message);
            if (error.message.includes('404')) {
                console.log('💡 Gợi ý: Kiểm tra Folder ID hoặc quyền Share của Service Account.');
            }
        }
        finally {
            yield prisma.$disconnect();
        }
    });
}
syncDrive();
