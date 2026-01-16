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
const prisma = new client_1.PrismaClient();
const DATA_FILE = path.join(__dirname, '../data/extracted_courses.json');
function seed() {
    return __awaiter(this, void 0, void 0, function* () {
        console.log("Starting Real Data Seeding...");
        if (!fs.existsSync(DATA_FILE)) {
            console.error("No extracted data found!");
            process.exit(1);
        }
        const rawData = JSON.parse(fs.readFileSync(DATA_FILE, 'utf-8'));
        console.log(`Loaded ${rawData.length} raw entries.`);
        // Cleaning: Clear old data
        // WARNING: This deletes all courses. In prod, update instead.
        yield prisma.lesson.deleteMany({});
        yield prisma.enrollment.deleteMany({});
        yield prisma.course.deleteMany({});
        console.log("Cleared database.");
        // Process Hierarchy
        // Target Structure: Subject -> Main Course (Teacher) -> Sub Courses
        // Input Format: name = "2K8 TEACHER NAME - SUB COURSE NAME"
        const coursesMap = new Map(); // Key: Teacher Name, Value: Course Object
        for (const entry of rawData) {
            let subject = entry.subject;
            let originalName = entry.name;
            let link = entry.link;
            // Skip if link is "CHƯA KHAI GIẢNG" or empty (optional, user wanted to ignore first 3 links but those are filtered by agent already)
            // If "CHƯA KHAI GIẢNG", maybe we still show it but disabled? 
            // User said: "Khóa con ... ẩn ban đầu", "Khóa chính ... chưa thanh toán"
            // Let's import everything.
            // Parse Name
            // Heuristic: "2K8 [TEACHER] - [SUB COURSE]"
            // Split by " - "
            const parts = originalName.split(' - ');
            // Find Teacher Name (Main Course Name)
            // Usually the first part contains "2K8" and Teacher Name
            let mainCourseTitle = parts[0].trim();
            let subCourseTitle = parts.length > 1 ? parts.slice(1).join(' - ').trim() : "Khóa học chính";
            // Special handling if the first part is just the Subject or "2K8" generic
            if (mainCourseTitle.toUpperCase() === subject.toUpperCase()) {
                // Unlikely given data
            }
            // Check if we already have this Main Course (Teacher)
            let mainCourse = coursesMap.get(mainCourseTitle);
            if (!mainCourse) {
                mainCourse = {
                    title: mainCourseTitle,
                    description: `Khóa học toàn diện môn ${subject} cùng ${mainCourseTitle}`,
                    price: 500000, // Default price
                    category: subject,
                    contentUrl: "", // Main course link (payment or general)
                    thumbnail: `https://via.placeholder.com/600x400?text=${encodeURIComponent(mainCourseTitle)}`,
                    children: []
                };
                coursesMap.set(mainCourseTitle, mainCourse);
            }
            // Add Sub Course
            // If subCourseTitle is "Khóa học chính" and we have a link, maybe assign it to main course?
            // But user said "Khóa con: TỰ ĐỘNG MỞ...".
            // Let's treat every entry as a sub-course if it has a specific link
            if (link && link !== "CHƯA KHAI GIẢNG") {
                mainCourse.children.push({
                    title: subCourseTitle,
                    description: subCourseTitle,
                    price: 0,
                    category: subject,
                    contentUrl: link,
                    thumbnail: `https://via.placeholder.com/600x400?text=${encodeURIComponent(subCourseTitle)}`
                });
            }
            // Update main course category just in case
            mainCourse.category = subject;
        }
        // Insert into DB
        for (const main of coursesMap.values()) {
            try {
                console.log(`Creating Main Course: ${main.title}`);
                yield prisma.course.create({
                    data: {
                        title: main.title,
                        description: main.description,
                        price: main.price,
                        category: main.category,
                        thumbnail: main.thumbnail,
                        contentUrl: "https://example.com/payment", // Placeholder payment link
                        children: {
                            create: main.children
                        }
                    }
                });
            }
            catch (e) {
                console.error(`Failed to create ${main.title}:`, e);
            }
        }
        console.log("Seeding Finished.");
    });
}
seed()
    .catch(e => {
    console.error(e);
    process.exit(1);
})
    .finally(() => __awaiter(void 0, void 0, void 0, function* () {
    yield prisma.$disconnect();
}));
