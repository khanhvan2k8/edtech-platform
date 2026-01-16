"use strict";
/**
 * Script helper để list tất cả courses từ database
 * Giúp bạn biết courseId để map với Drive File IDs
 *
 * Usage:
 *   npx ts-node scripts/list-courses.ts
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
const client_1 = require("@prisma/client");
const fs = __importStar(require("fs"));
const prisma = new client_1.PrismaClient();
function listCourses() {
    return __awaiter(this, void 0, void 0, function* () {
        console.log('📚 Lấy danh sách courses từ database...\n');
        try {
            const courses = yield prisma.course.findMany({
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
            const grouped = {};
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
            fs.writeFileSync(outputPath, JSON.stringify(courses, null, 2));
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
        }
        catch (error) {
            console.error('❌ Lỗi:', error.message);
            throw error;
        }
        finally {
            yield prisma.$disconnect();
        }
    });
}
// Run
listCourses().catch((error) => {
    console.error('Fatal error:', error);
    process.exit(1);
});
