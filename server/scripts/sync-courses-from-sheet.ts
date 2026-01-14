
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const coursesToSync = [
    {
        "subject": "ĐÁNH GIÁ NĂNG LỰC & ĐÁNH GIÁ TƯ DUY",
        "name": "LUYỆN THI ĐÁNH GIÁ NĂNG LỰC HÀ NỘI - MAPSTUDY.VN",
        "link": "https://docs.google.com/spreadsheets/d/1J7fp8dDhknp6ACNDAHkty6R5k8seHgyt_UMDDktgIDY/edit?gid=0#gid=0"
    },
    {
        "subject": "ĐÁNH GIÁ NĂNG LỰC & ĐÁNH GIÁ TƯ DUY",
        "name": "GIAI ĐOẠN 1 - NỀN TẢNG",
        "link": "https://docs.google.com/spreadsheets/d/126AABYJII0MO35hq7Qjo2YBx6cm0xuAH6HXKCMXTMw0/edit?usp=sharing"
    },
    {
        "subject": "ĐÁNH GIÁ NĂNG LỰC & ĐÁNH GIÁ TƯ DUY",
        "name": "GIAI ĐOẠN 1 - NỀN TẢNG",
        "link": "https://docs.google.com/spreadsheets/d/1CFlw_ZEaC7lCsCWDeV12msOGHxpZmSQdQRPKXVxiitA/edit?gid=0#gid=0"
    },
    {
        "subject": "ĐÁNH GIÁ NĂNG LỰC & ĐÁNH GIÁ TƯ DUY",
        "name": "LUYỆN ĐỀ",
        "link": "https://docs.google.com/spreadsheets/d/168MFHQ7FwayjKFeW7OIHczGxntaD4AwVhWQJXmjCOeo/edit?gid=0#gid=0"
    },
    {
        "subject": "ĐÁNH GIÁ NĂNG LỰC & ĐÁNH GIÁ TƯ DUY",
        "name": "GIAI ĐOẠN 1 - NỀN TẢNG",
        "link": "https://docs.google.com/spreadsheets/d/1A0F4Lei-N24fshIt-_Mcl2XJu2ZDnVzkWaP8zfF4HbM/edit?gid=0#gid=0"
    },
    {
        "subject": "MÔN TOÁN",
        "name": "CHUYÊN ĐỀ LỚP 11 Đ",
        "link": "https://docs.google.com/spreadsheets/d/1AegKsQ19L7Ake91wS0l4MJjOtAnnbwGAJhUx-6ldJD8/edit?usp=drive_link"
    },
    {
        "subject": "MÔN TOÁN",
        "name": "CHUYÊN ĐỀ LỚP 12 Đ",
        "link": "https://docs.google.com/spreadsheets/d/1gtVIC8nkjQ28pgKeYL7HDx3LWY_T3g2gPLMHICr4nzU/edit?usp=drive_link"
    },
    {
        "subject": "MÔN TOÁN",
        "name": "KHÓA T NỀN TẢNG TENSCHOOL",
        "link": "https://docs.google.com/spreadsheets/d/1KqDDpwmiz21NV5ocLagBG9ANh7PZq-czVTDS--Axt2s/edit?gid=0#gid=0"
    },
    {
        "subject": "MÔN TOÁN",
        "name": "LỚP 11",
        "link": "https://docs.google.com/spreadsheets/d/1hfCn8MCCh3ui9Zw0VfbBkge6mTEzMcA2NX5z8GKFpNQ/edit?gid=0#gid=0"
    },
    {
        "subject": "MÔN TOÁN",
        "name": "SSVOD CHUYÊN ĐỀ 1 Đ",
        "link": "https://docs.google.com/spreadsheets/d/1Ko7zNHUqU1XuHz0Z63AG_3ktBRFgGadyC4fQ6qvGvV4/edit?gid=0#gid=0"
    },
    {
        "subject": "MÔN TOÁN",
        "name": "CLASSIN CHUYÊN ĐỀ S1",
        "link": "https://docs.google.com/spreadsheets/d/1YJrGsoTS0IkhQK9a2q5lhtyBiep4eIdq3t2e56mKs6w/edit?gid=0#gid=0"
    },
    {
        "subject": "MÔN TOÁN",
        "name": "STEP 0 : THE TRUTH Đ",
        "link": "https://docs.google.com/spreadsheets/d/1vuoH9koGsEFoIYJPPedx_0D55A9CcozV-6RV1vANGFk/edit?usp=drive_link"
    },
    {
        "subject": "MÔN TOÁN",
        "name": "STEP 1 - STARTUP BON 2026",
        "link": "https://docs.google.com/spreadsheets/d/1VzzjqFQFV-L8qenelNvOl6mwyj4_3-Agml9FZGcFhNw/edit?gid=0#gid=0"
    },
    {
        "subject": "MÔN LÝ",
        "name": "KHOÁ I : CHUYÊN ĐỀ",
        "link": "https://docs.google.com/spreadsheets/d/1KduBFRvVHOdBD-urcH6Lq_dDsdIGacGMARBZGJ4VJww/edit?gid=0#gid=0"
    },
    {
        "subject": "MÔN LÝ",
        "name": "KHOÁ M : VẬN DỤNG VÀ VẬN DỤNG CAO",
        "link": "https://docs.google.com/spreadsheets/d/10gmnYsciASKRX50RUeE3_2rHsCJSkVDYAW7RFzqCbtQ/edit?gid=0#gid=0"
    },
    {
        "subject": "MÔN LÝ",
        "name": "LIVE C : CHUYÊN ĐỀ",
        "link": "https://docs.google.com/spreadsheets/d/1bg_AswoOUaYiHP8gIfgtg_tg4pHe9tKUJU5dI976hmE/edit?gid=0#gid=0"
    },
    {
        "subject": "MÔN LÝ",
        "name": "CHUYÊN ĐỀ CƠ BẢN VẬT LÝ 11 Đ",
        "link": "https://docs.google.com/spreadsheets/d/1LB7rjiM0YwOWqoUZZayR07UAWACuEf3Gku7Z_JiKNXg/edit?usp=drive_link"
    },
    {
        "subject": "MÔN LÝ",
        "name": "CHUYÊN ĐỀ NÂNG CAO VẬT LÝ 12 Đ",
        "link": "https://docs.google.com/spreadsheets/d/13W2sP2QUNH27emPdoRzdvq8p5qB1qIU3261zTUNshqo/edit?usp=drive_link"
    },
    {
        "subject": "MÔN LÝ",
        "name": "ZOOM H - CHUYÊN ĐỀ , TRANG BỊ ĐẦY ĐỦ KIẾN THỨC",
        "link": "https://docs.google.com/spreadsheets/d/1gHxEhiHygXsmiqkXEw_9qKwJGUSZk3uu4c80_OxeTMM/edit?gid=0#gid=0"
    },
    {
        "subject": "MÔN LÝ",
        "name": "KHÓA I : CHUYÊN ĐỀ",
        "link": "https://docs.google.com/spreadsheets/d/1fC7sqWAKZLtVMRFthoFGpCyzAFVYuwhxClf4bZr512I/edit?gid=0#gid=0"
    },
    {
        "subject": "MÔN LÝ",
        "name": "2K8 XUẤT PHÁT SỚM - CHUYÊN ĐỀ 11 Đ",
        "link": "https://docs.google.com/spreadsheets/d/1tEUMM3LIljQYNVEFLWjdZI0gRM_ssCtn4ehNJjSgTEc/edit?usp=drive_link"
    },
    {
        "subject": "MÔN LÝ",
        "name": "2K8 XUẤT PHÁT SỚM - CHUYÊN ĐỀ 12 Đ",
        "link": "https://docs.google.com/spreadsheets/d/11E1HfcbrM8f4JskXo3immNCLgMdmSFKZLhC27m-hA8c/edit?usp=drive_link"
    },
    {
        "subject": "MÔN HÓA",
        "name": "HÓA 11 : HÓA HỮU CƠ Đ",
        "link": "https://docs.google.com/spreadsheets/d/1tAJzs6eTO6HvArKhxc4QAjan5nwGC9JPT2mjRHlp2Dc/edit?usp=drive_link"
    },
    {
        "subject": "MÔN HÓA",
        "name": "LIVE I : NỀN TẢNG Đ",
        "link": "https://docs.google.com/spreadsheets/d/1F-C-0FpFqNRojdsKwk6dl6ZOSsEC4hP2MtLGunOGCJ0/edit?usp=drive_link"
    },
    {
        "subject": "MÔN HÓA",
        "name": "CHUYÊN ĐỀ LỚP 12",
        "link": "https://docs.google.com/spreadsheets/d/107Tn2scaNNMdupdgqUyYr8-HQa0XMzyafN-sSMmaV_M/edit?gid=0#gid=0"
    },
    {
        "subject": "MÔN VĂN",
        "name": "CHUYÊN SÂU",
        "link": "https://docs.google.com/spreadsheets/d/1h1HN_unQfI3Ea2aEVzJtC8ivUEVyzNbyRGKHIFVZ18A/edit?gid=0#gid=0"
    },
    {
        "subject": "MÔN VĂN",
        "name": "ÔN TẬP LỚP 11 & ĐỌC HIỂU 10/10",
        "link": "https://docs.google.com/spreadsheets/d/1pzw7cnvATAPj1_iJzzAvS0CF1uVr5OgJ9owDGcT02ZY/edit?gid=0#gid=0"
    },
    {
        "subject": "MÔN VĂN",
        "name": "LIVE CHUYÊN SÂU",
        "link": "https://docs.google.com/spreadsheets/d/1L7jxvemtM8_qKlhJ-NmPq0QF21afw0cxGRP_Q8m_gyk/edit?gid=0#gid=0"
    },
    {
        "subject": "MÔN SINH",
        "name": "NỀN TẢNG SINH HỌC",
        "link": "https://docs.google.com/spreadsheets/d/1k6xBGMcmcc44s8W9hf71RF047-9pKk0PV9FZL6PQEHg/edit?gid=0#gid=0"
    },
    {
        "subject": "MÔN SINH",
        "name": "LIVE TỔNG ÔN SINH HỌC",
        "link": "https://docs.google.com/spreadsheets/d/1Aqgpx50uFMWtrDurzj2wWJ8KSEaNVg-cyyqgUp5QjBM/edit?gid=0#gid=0"
    },
    {
        "subject": "TIẾNG ANH",
        "name": "PRO3M 8+ NGỮ PHÁP TIẾNG ANH TRỌN ĐỜI 2026 Đ",
        "link": "https://docs.google.com/spreadsheets/d/1rRp8Yqx9B9oCjTmhy5S1wUOy8bSyK4bAdxv1OrGnwjA/edit?usp=drive_link"
    },
    {
        "subject": "TIẾNG ANH",
        "name": "PRO3M 8+ ANH VĂN 10 11 12 ( CƠ BẢN VÀ MỞ RỘNG ) 2026 Đ",
        "link": "https://docs.google.com/spreadsheets/d/1IvwQMLET3RWLWFP-1Kurkbip08MvapJLokwIYN77Zc4/edit?usp=drive_link"
    },
    {
        "subject": "TIẾNG ANH",
        "name": "PRO3M 8+ CÁC DẠNG CÂU HỎI TRONG ĐỀ THI THPT QUỐC GIA Đ",
        "link": "https://docs.google.com/spreadsheets/d/1a0D6tfUyzFBheVfGJHQ5HTMwZVw85tXNrLN9pFZE1cA/edit?usp=drive_link"
    },
    {
        "subject": "TIẾNG ANH",
        "name": "PRO3M PLUS - PLUS 1 - LUYỆN TỪ VỰNG TÍCH CỰC 2026 Đ",
        "link": "https://docs.google.com/spreadsheets/d/1Uv3XG3ggIjeBYi0Wte5x8lN4PqZHlm7gv8dnMueaNR0/edit?usp=drive_link"
    },
    {
        "subject": "TIẾNG ANH",
        "name": "PRO3M 9+ PLUS - ĐỌC ĐIỀN VÀ ĐỌC HIỂU CHUYÊN SÂU 2026 Đ",
        "link": "https://docs.google.com/spreadsheets/d/1FPn1p9_DbueEgjbgYc6OFmXfUTJVOjpdGdm8t1rodzA/edit?usp=drive_link"
    },
    {
        "subject": "TIẾNG ANH",
        "name": "FLASHCARD ONLINE : HỌC VÀ GHI NHỚ TỪ VỰNG TRỌNG ĐIỂM 2026 Đ",
        "link": "https://docs.google.com/spreadsheets/d/1UJUHt62u2vQTGDe_wvJBK7g9cuOEmk_5HjahlulVBrg/edit?usp=drive_link"
    },
    {
        "subject": "TIẾNG ANH",
        "name": "NGÂN HÀNG ĐỀ THI TỐT NGHIỆP THPT QUỐC GIA 2026 Đ",
        "link": "https://docs.google.com/spreadsheets/d/1c3RccUAgFn59EOQ3qSGt9kfbVRoZkwhrRV5tHk5A8Uc/edit?usp=drive_link"
    },
    {
        "subject": "MÔN SỬ",
        "name": "LIVE S : KHỞI ĐỘNG",
        "link": "https://docs.google.com/spreadsheets/d/13odUx5rNDmzncRqRZetSSprNhCQrYhxpox2JjqV7Bfo/edit?gid=0#gid=0"
    },
    {
        "subject": "MÔN SỬ",
        "name": "LIVE C : KIẾN THỨC CHUYÊN SÂU",
        "link": "https://docs.google.com/spreadsheets/d/1K0na1KvuxpPkoMn0JUjr8KVDiLj6_CEECybRpIQDWLA/edit?gid=0#gid=0"
    },
    {
        "subject": "MÔN ĐỊA",
        "name": "TỔNG ÔN CHUYÊN SÂU",
        "link": "https://docs.google.com/spreadsheets/d/19vSCjM_57U4PjHhzGiLElmhh_aFfa4TgJhaYARDUiGA/edit?gid=0#gid=0"
    }
];

// Helper to normalize strings
function normalize(str: string) {
    return str.trim().replace(/\s+/g, ' ');
}

async function syncCourses() {
    console.log("Starting Course Sync...");

    const stats = {
        updated: 0,
        created: 0,
        skipped: 0
    };

    const logs: string[] = [];

    for (const course of coursesToSync) {
        const title = normalize(course.name);
        // Fill subject if missing (based on previous or context if needed, but here we hardcoded good values)
        const category = course.subject ? normalize(course.subject) : "General";
        const link = course.link;

        if (!title) {
            logs.push(`SKIPPED: Course with empty name`);
            stats.skipped++;
            continue;
        }

        // Check if course exists
        const existingCourse = await prisma.course.findFirst({
            where: {
                title: {
                    equals: title,
                    mode: 'insensitive'
                }
            }
        });

        if (existingCourse) {
            // Update
            await prisma.course.update({
                where: { id: existingCourse.id },
                data: {
                    contentUrl: link,
                    category: category !== "General" ? category : existingCourse.category // Update category only if we have a valid one
                }
            });
            logs.push(`UPDATED: ${title} -> ${link}`);
            stats.updated++;
        } else {
            // Create
            await prisma.course.create({
                data: {
                    title: title,
                    description: title, // use Title as description for now
                    price: 0, // Default price
                    category: category,
                    contentUrl: link,
                    thumbnail: 'https://via.placeholder.com/600x400?text=' + encodeURIComponent(category)
                }
            });
            logs.push(`CREATED: ${title} [${category}] -> ${link}`);
            stats.created++;
        }
    }

    console.log("\n--- SYNC REPORT ---");
    console.log(`Created: ${stats.created}`);
    console.log(`Updated: ${stats.updated}`);
    console.log(`Skipped: ${stats.skipped}`);
    console.log("\n--- LOGS ---");
    console.log(logs.join("\n"));
}

syncCourses()
    .catch(e => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
