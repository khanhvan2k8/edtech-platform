/**
 * Script tự động apply database migration cho Google Drive
 * 
 * Chạy sau khi đã có DATABASE_URL trong .env
 * 
 * Usage:
 *   npx ts-node scripts/auto-update-database.ts
 */

import { PrismaClient } from '@prisma/client';
import * as fs from 'fs';
import * as path from 'path';

const prisma = new PrismaClient();

async function applyMigration() {
    console.log('🚀 Bắt đầu apply migration Google Drive...\n');

    try {
        // 1. Kiểm tra connection
        console.log('1️⃣  Kiểm tra database connection...');
        await prisma.$queryRaw`SELECT 1`;
        console.log('   ✓ Database connection OK\n');

        // 2. Check nếu driveFileId column đã tồn tại
        console.log('2️⃣  Kiểm tra schema hiện tại...');
        const checkColumn = await prisma.$queryRaw`
            SELECT column_name 
            FROM information_schema.columns 
            WHERE table_name = 'Course' 
            AND column_name = 'driveFileId'
        ` as any[];

        if (checkColumn.length > 0) {
            console.log('   ⚠️  Column driveFileId đã tồn tại, skip migration');
        } else {
            console.log('   → Thêm column driveFileId vào Course table...');
            await prisma.$executeRaw`ALTER TABLE "Course" ADD COLUMN "driveFileId" TEXT`;
            console.log('   ✓ Column driveFileId đã được thêm\n');
        }

        // 3. Check nếu DrivePermissionLog table đã tồn tại
        const checkTable = await prisma.$queryRaw`
            SELECT table_name 
            FROM information_schema.tables 
            WHERE table_schema = 'public' 
            AND table_name = 'DrivePermissionLog'
        ` as any[];

        if (checkTable.length > 0) {
            console.log('   ⚠️  Table DrivePermissionLog đã tồn tại, skip');
        } else {
            console.log('   → Tạo table DrivePermissionLog...');

            await prisma.$executeRaw`
                CREATE TABLE "DrivePermissionLog" (
                    "id" TEXT NOT NULL,
                    "orderId" TEXT NOT NULL,
                    "userId" TEXT NOT NULL,
                    "userEmail" TEXT NOT NULL,
                    "fileIds" TEXT[],
                    "results" TEXT NOT NULL,
                    "status" TEXT NOT NULL,
                    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
                    CONSTRAINT "DrivePermissionLog_pkey" PRIMARY KEY ("id")
                )
            `;
            console.log('   ✓ Table DrivePermissionLog đã tạo\n');

            // 4. Tạo indexes
            console.log('3️⃣  Tạo indexes...');
            await prisma.$executeRaw`CREATE INDEX "DrivePermissionLog_orderId_idx" ON "DrivePermissionLog"("orderId")`;
            await prisma.$executeRaw`CREATE INDEX "DrivePermissionLog_userId_idx" ON "DrivePermissionLog"("userId")`;
            await prisma.$executeRaw`CREATE INDEX "DrivePermissionLog_userEmail_idx" ON "DrivePermissionLog"("userEmail")`;
            await prisma.$executeRaw`CREATE INDEX "DrivePermissionLog_createdAt_idx" ON "DrivePermissionLog"("createdAt")`;
            console.log('   ✓ Indexes đã tạo\n');

            // 5. Add foreign keys
            console.log('4️⃣  Thêm foreign keys...');
            await prisma.$executeRaw`ALTER TABLE "DrivePermissionLog" ADD CONSTRAINT "DrivePermissionLog_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES "Order"("id") ON DELETE RESTRICT ON UPDATE CASCADE`;
            await prisma.$executeRaw`ALTER TABLE "DrivePermissionLog" ADD CONSTRAINT "DrivePermissionLog_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE`;
            console.log('   ✓ Foreign keys đã thêm\n');
        }

        // 6. Verify migration
        console.log('5️⃣  Verify migration...');
        const verifyColumn = await prisma.$queryRaw`
            SELECT column_name, data_type 
            FROM information_schema.columns 
            WHERE table_name = 'Course' 
            AND column_name = 'driveFileId'
        ` as any[];

        const verifyTable = await prisma.$queryRaw`
            SELECT table_name 
            FROM information_schema.tables 
            WHERE table_name = 'DrivePermissionLog'
        ` as any[];

        if (verifyColumn.length > 0 && verifyTable.length > 0) {
            console.log('   ✓ Migration successful!\n');
            console.log('✅ HOÀN THÀNH! Database đã ready cho Google Drive integration.\n');
            return true;
        } else {
            console.error('   ✗ Migration verification failed!');
            return false;
        }

    } catch (error: any) {
        console.error('\n❌ LỖI:', error.message);
        console.error('\nChi tiết:', error);
        return false;
    } finally {
        await prisma.$disconnect();
    }
}

// Run
applyMigration()
    .then((success) => {
        process.exit(success ? 0 : 1);
    })
    .catch((error) => {
        console.error('Fatal error:', error);
        process.exit(1);
    });
