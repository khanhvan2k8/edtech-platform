
import { PrismaClient } from '@prisma/client';
import * as fs from 'fs';
import * as path from 'path';

const prisma = new PrismaClient();
const DATA_FILE = path.join(__dirname, '../data/extracted_courses.json');

async function seed() {
    console.log("Starting Real Data Seeding...");

    if (!fs.existsSync(DATA_FILE)) {
        console.error("No extracted data found!");
        process.exit(1);
    }

    const rawData = JSON.parse(fs.readFileSync(DATA_FILE, 'utf-8'));
    console.log(`Loaded ${rawData.length} raw entries.`);

    // Cleaning: Clear old data
    // WARNING: This deletes all courses. In prod, update instead.
    await prisma.lesson.deleteMany({});
    await prisma.enrollment.deleteMany({});
    await prisma.course.deleteMany({});
    console.log("Cleared database.");

    // Process Hierarchy
    // Target Structure: Subject -> Main Course (Teacher) -> Sub Courses
    // Input Format: name = "2K8 TEACHER NAME - SUB COURSE NAME"

    const coursesMap = new Map<string, any>(); // Key: Teacher Name, Value: Course Object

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
            await prisma.course.create({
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
        } catch (e) {
            console.error(`Failed to create ${main.title}:`, e);
        }
    }

    console.log("Seeding Finished.");
}

seed()
    .catch(e => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
