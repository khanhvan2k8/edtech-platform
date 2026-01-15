
import { PrismaClient } from '@prisma/client';
import * as fs from 'fs';
import * as path from 'path';
import { parse } from 'csv-parse/sync';

const prisma = new PrismaClient();

// Configuration
const CSV_FILE_PATH = path.join(__dirname, '../data/courses_template.csv');

// Interfaces matching the CSV columns
interface CourseRow {
    'Môn học': string;
    'Khóa chính (Giáo viên)': string;
    'Khóa con (Nội dung)': string;
    'Link': string;
    // Optional: Price columns if they exist in future, currently assuming Main Course has price 0 or updated via other means?
    // User said: Main Course "Là khóa phải thanh toán", Sub "Không cần".
    // We will set a default price for Main Course if creating new ones.
}

async function syncCourses() {
    console.log("Starting Course Sync from CSV...");

    if (!fs.existsSync(CSV_FILE_PATH)) {
        console.error(`CSV File not found at: ${CSV_FILE_PATH}`);
        console.error("Please export your Google Sheet to CSV and save it to this location.");
        process.exit(1);
    }

    const fileContent = fs.readFileSync(CSV_FILE_PATH, 'utf-8');

    // Parse CSV
    const records = parse(fileContent, {
        columns: true,
        skip_empty_lines: true,
        trim: true
    }) as CourseRow[];

    console.log(`Found ${records.length} records.`);

    let lastSubject = '';
    let lastMainCourseId: string | null = null;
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
        if (subject) lastSubject = subject;

        // Determine Row Type
        // 1. New Main Course
        if (mainCourseName) {
            console.log(`Processing Main Course: ${mainCourseName} (${lastSubject})`);

            // Check if exists
            let mainCourse = await prisma.course.findFirst({
                where: {
                    title: mainCourseName,
                    parentId: null // Ensure it is a main course
                }
            });

            const courseData = {
                title: mainCourseName,
                description: `Khóa học ${mainCourseName} - Môn ${lastSubject}`,
                category: lastSubject,
                contentUrl: (!subCourseName && link) ? link : (mainCourse?.contentUrl || ''), // Only set link if it's not a row defining a subcourse, OR if it's the main course row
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
                mainCourse = await prisma.course.update({
                    where: { id: mainCourse.id },
                    data: courseData
                });
            } else {
                mainCourse = await prisma.course.create({
                    data: {
                        ...courseData,
                        thumbnail: 'https://via.placeholder.com/600x400?text=' + encodeURIComponent(lastSubject + ' - ' + mainCourseName)
                    }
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
            let subCourse = await prisma.course.findFirst({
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
                await prisma.course.update({
                    where: { id: subCourse.id },
                    data: subCourseData
                });
            } else {
                await prisma.course.create({
                    data: {
                        ...subCourseData,
                        thumbnail: 'https://via.placeholder.com/600x400?text=' + encodeURIComponent(subCourseName)
                    }
                });
            }
            stats.subCourses++;
        }
    }

    console.log("\n--- SYNC COMPLETED ---");
    console.log(`Subjects: ${Array.from(stats.subjects).join(', ')}`);
    console.log(`Main Courses: ${stats.mainCourses}`);
    console.log(`Sub Courses: ${stats.subCourses}`);
}

syncCourses()
    .catch(e => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
