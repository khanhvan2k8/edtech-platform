"use strict";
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
const path = __importStar(require("path"));
const sync_1 = require("csv-parse/sync");
const prisma = new client_1.PrismaClient();
// Configuration
const CSV_FILE_PATH = path.join(__dirname, '../data/courses_template.csv');
function syncCourses() {
    return __awaiter(this, void 0, void 0, function* () {
        console.log("Starting Course Sync from CSV...");
        if (!fs.existsSync(CSV_FILE_PATH)) {
            console.error(`CSV File not found at: ${CSV_FILE_PATH}`);
            console.error("Please export your Google Sheet to CSV and save it to this location.");
            process.exit(1);
        }
        const fileContent = fs.readFileSync(CSV_FILE_PATH, 'utf-8');
        // Parse CSV
        const records = (0, sync_1.parse)(fileContent, {
            columns: true,
            skip_empty_lines: true,
            trim: true
        });
        console.log(`Found ${records.length} records.`);
        let lastSubject = '';
        let lastMainCourseId = null;
        let lastMainCourseTitle = '';
        const stats = {
            subjects: new Set(),
            mainCourses: 0,
            subCourses: 0,
            skipped: 0
        };
        for (const record of records) {
            const subject = record['Môn học'] || lastSubject;
            const mainCourseName = record['Khóa chính (Giáo viên)']; // Can be empty if it's a sub-course row following a main course
            const subCourseName = record['Khóa con (Nội dung)'];
            const link = record['Link'];
            if (!subject && !mainCourseName && !subCourseName) {
                stats.skipped++;
                continue;
            }
            // Update context (Fill down)
            if (subject)
                lastSubject = subject;
            // Determine Row Type
            // 1. New Main Course
            if (mainCourseName) {
                console.log(`Processing Main Course: ${mainCourseName} (${lastSubject})`);
                // Check if exists
                let mainCourse = yield prisma.course.findFirst({
                    where: {
                        title: mainCourseName,
                        parentId: null // Ensure it is a main course
                    }
                });
                const courseData = {
                    title: mainCourseName,
                    description: `Khóa học ${mainCourseName} - Môn ${lastSubject}`,
                    category: lastSubject,
                    contentUrl: (!subCourseName && link) ? link : ((mainCourse === null || mainCourse === void 0 ? void 0 : mainCourse.contentUrl) || ''), // Only set link if it's not a row defining a subcourse, OR if it's the main course row
                    price: mainCourse ? mainCourse.price : 500000, // Default price if new, else keep existing
                    parentId: null
                };
                // If the row also has a link and it's a main course row, use it.
                // Some main courses might have a link (Payment/Open), others might just be containers.
                // User: "Khóa chính: LINK THANH TOÁN hoặc ĐÃ MỞ"
                if (link && !subCourseName) {
                    courseData.contentUrl = link;
                }
                if (mainCourse) {
                    mainCourse = yield prisma.course.update({
                        where: { id: mainCourse.id },
                        data: courseData
                    });
                }
                else {
                    mainCourse = yield prisma.course.create({
                        data: Object.assign(Object.assign({}, courseData), { thumbnail: 'https://via.placeholder.com/600x400?text=' + encodeURIComponent(lastSubject + ' - ' + mainCourseName) })
                    });
                }
                lastMainCourseId = mainCourse.id;
                lastMainCourseTitle = mainCourse.title;
                stats.mainCourses++;
                stats.subjects.add(lastSubject);
            }
            // 2. Sub Course
            if (subCourseName) {
                if (!lastMainCourseId) {
                    console.warn(`SKIPPING Sub Course "${subCourseName}" because no Main Course context found.`);
                    continue;
                }
                console.log(`  -> Sub Course: ${subCourseName}`);
                // Check existence (scoped to parent to allow same sub-course names in different parents?)
                // Assuming title is unique enough or we find by title + parentId
                let subCourse = yield prisma.course.findFirst({
                    where: {
                        title: subCourseName,
                        parentId: lastMainCourseId
                    }
                });
                const subCourseData = {
                    title: subCourseName,
                    description: `Chuyên đề ${subCourseName}`,
                    category: lastSubject,
                    contentUrl: link,
                    price: 0, // Free included in parent
                    parentId: lastMainCourseId
                };
                if (subCourse) {
                    yield prisma.course.update({
                        where: { id: subCourse.id },
                        data: subCourseData
                    });
                }
                else {
                    yield prisma.course.create({
                        data: Object.assign(Object.assign({}, subCourseData), { thumbnail: 'https://via.placeholder.com/600x400?text=' + encodeURIComponent(subCourseName) })
                    });
                }
                stats.subCourses++;
            }
        }
        console.log("\n--- SYNC COMPLETED ---");
        console.log(`Subjects: ${Array.from(stats.subjects).join(', ')}`);
        console.log(`Main Courses: ${stats.mainCourses}`);
        console.log(`Sub Courses: ${stats.subCourses}`);
    });
}
syncCourses()
    .catch(e => {
    console.error(e);
    process.exit(1);
})
    .finally(() => __awaiter(void 0, void 0, void 0, function* () {
    yield prisma.$disconnect();
}));
