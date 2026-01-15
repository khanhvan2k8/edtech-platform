
import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

async function seed() {
    console.log("Seeding Demo Data...");

    // 1. Clean existing courses to avoid clutter
    await prisma.lesson.deleteMany({});
    await prisma.enrollment.deleteMany({});
    await prisma.course.deleteMany({});
    console.log("Cleared old data.");

    // 2. Define the exact structure requested
    // Subject: VẬT LÍ
    // Main: 2K8 VẬT LÍ – THẦY VŨ NGỌC ANH
    // Subs: Khóa I, Khóa M

    // --- PHYSICS ---
    const physicsMain = await prisma.course.create({
        data: {
            title: "2K8 VẬT LÍ – THẦY VŨ NGỌC ANH",
            description: "Khóa học Vật Lí 12 chuyên sâu cùng thầy Vũ Ngọc Anh. Bao gồm toàn bộ kiến thức và kỹ năng làm bài.",
            price: 500000,
            category: "VẬT LÍ",
            contentUrl: "https://example.com/check-payment",
            thumbnail: "https://images.unsplash.com/photo-1636466497217-26a8cbeaf0fe?w=800&q=80",
            children: {
                create: [
                    {
                        title: "Khóa I: Chuyên đề",
                        description: "Hệ thống toàn bộ chuyên đề Vật Lí 12.",
                        price: 0,
                        category: "VẬT LÍ",
                        contentUrl: "https://docs.google.com/spreadsheets/d/demo-link-1",
                        thumbnail: "https://via.placeholder.com/600x400?text=Khoa+I"
                    },
                    {
                        title: "Khóa M: Vận dụng & Vận dụng cao",
                        description: "Luyện tập các bài toán khó 9+.",
                        price: 0,
                        category: "VẬT LÍ",
                        contentUrl: "https://docs.google.com/spreadsheets/d/demo-link-2",
                        thumbnail: "https://via.placeholder.com/600x400?text=Khoa+M"
                    }
                ]
            }
        }
    });
    console.log(`Created Physics Course: ${physicsMain.title} with 2 sub-courses.`);

    // --- MATH ---
    // Subject: TOÁN
    // Main: 2K8 TOÁN – THẦY ĐỖ VĂN ĐỨC
    const mathMain = await prisma.course.create({
        data: {
            title: "2K8 TOÁN – THẦY ĐỖ VĂN ĐỨC",
            description: "Toán 12 - Chương trình mới - Thầy Đỗ Văn Đức (2008).",
            price: 600000,
            category: "TOÁN",
            contentUrl: "https://example.com/math-payment",
            thumbnail: "https://images.unsplash.com/photo-1635070041078-e363dbe005cb?w=800&q=80",
            children: {
                create: [
                    {
                        title: "Khóa I: Hàm Số",
                        description: "Chuyên đề Hàm số toàn tập.",
                        price: 0,
                        category: "TOÁN",
                        contentUrl: "https://docs.google.com/spreadsheets/d/math-link-1",
                        thumbnail: "https://via.placeholder.com/600x400?text=Ham+So"
                    },
                    {
                        title: "Khóa M: Mũ - Logarit",
                        description: "Chuyên đề Mũ và Logarit.",
                        price: 0,
                        category: "TOÁN",
                        contentUrl: "https://docs.google.com/spreadsheets/d/math-link-2",
                        thumbnail: "https://via.placeholder.com/600x400?text=Mu+Log"
                    }
                ]
            }
        }
    });
    console.log(`Created Math Course: ${mathMain.title} with 2 sub-courses.`);

    // --- CHEMISTRY ---
    // Subject: HÓA HỌC
    // Main: 2K8 HÓA – THẦY NGUYỄN ANH PHONG
    const chemMain = await prisma.course.create({
        data: {
            title: "2K8 HÓA – THẦY NGUYỄN ANH PHONG",
            description: "Hóa học 12 NAP - Thầy Nguyễn Anh Phong.",
            price: 450000,
            category: "HÓA HỌC",
            contentUrl: "https://example.com/chem-payment",
            thumbnail: "https://images.unsplash.com/photo-1603126857599-f6e157fa2fe6?w=800&q=80",
            children: {
                create: [
                    {
                        title: "Khóa Esters & Lipids",
                        description: "Chuyên đề Este - Lipit.",
                        price: 0,
                        category: "HÓA HỌC",
                        contentUrl: "https://docs.google.com/spreadsheets/d/chem-link-1",
                        thumbnail: "https://via.placeholder.com/600x400?text=Este"
                    }
                ]
            }
        }
    });
    console.log(`Created Chem Course: ${chemMain.title} with 1 sub-course.`);

    console.log("Seeding Finished!");
}

seed()
    .catch(e => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
