-- Add driveFileId to Course table
ALTER TABLE "Course" ADD COLUMN IF NOT EXISTS "driveFileId" TEXT;

-- Create DrivePermissionLog table
CREATE TABLE IF NOT EXISTS "DrivePermissionLog" (
    "id" TEXT NOT NULL,
    "orderId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "userEmail" TEXT NOT NULL,
    "fileIds" TEXT[],
    "results" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "DrivePermissionLog_pkey" PRIMARY KEY ("id")
);

-- Create indexes
CREATE INDEX IF NOT EXISTS "DrivePermissionLog_orderId_idx" ON "DrivePermissionLog"("orderId");
CREATE INDEX IF NOT EXISTS "DrivePermissionLog_userId_idx" ON "DrivePermissionLog"("userId");
CREATE INDEX IF NOT EXISTS "DrivePermissionLog_userEmail_idx" ON "DrivePermissionLog"("userEmail");
CREATE INDEX IF NOT EXISTS "DrivePermissionLog_createdAt_idx" ON "DrivePermissionLog"("createdAt");

-- Add foreign keys
ALTER TABLE "DrivePermissionLog" ADD CONSTRAINT "DrivePermissionLog_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES "Order"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "DrivePermissionLog" ADD CONSTRAINT "DrivePermissionLog_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
