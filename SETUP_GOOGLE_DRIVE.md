# 🚀 Hướng dẫn Setup Google Drive Auto-Permission

## Tổng quan

Hệ thống này tự động cấp quyền truy cập file Google Drive cho khách hàng ngay sau khi họ thanh toán thành công.

**Luồng hoạt động:**
```
Khách thanh toán → Webhook từ Casso/SePay → Tự động cấp quyền Drive → Gửi email thông báo
```

---

## 📋 Bước 1: Tạo Google Cloud Project

### 1.1 Truy cập Google Cloud Console
https://console.cloud.google.com

### 1.2 Tạo Project mới
- Click **Create Project**
- Name: `EdTech-Drive-Automation`
- Click **Create**

### 1.3 Enable Google Drive API
1. Vào **APIs & Services** > **Library**
2. Tìm "**Google Drive API**"
3. Click **Enable**

---

## 📋 Bước 2: Tạo Service Account

### 2.1 Tạo Service Account
1. Vào **IAM & Admin** > **Service Accounts**
2. Click **Create Service Account**
3. Điền thông tin:
   - **Name**: `edtech-drive-bot`
   - **Description**: `Service account for auto-granting Drive permissions`
4. Click **Create and Continue**
5. Skip permissions → Click **Done**

### 2.2 Tạo JSON Key
1. Click vào **Service Account** vừa tạo
2. Chọn tab **Keys**
3. Click **Add Key** > **Create new key**
4. Chọn **JSON**
5. Click **Create** → File JSON sẽ tự động download

**File JSON có dạng:**
```json
{
  "type": "service_account",
  "project_id": "edtech-drive-xxx",
  "private_key_id": "xxx",
  "private_key": "-----BEGIN PRIVATE KEY-----\nxxx...",
  "client_email": "edtech-drive-bot@xxx.iam.gserviceaccount.com",
  ...
}
```

### 2.3 Copy email Service Account
- Copy email dạng: `edtech-drive-bot@xxx.iam.gserviceaccount.com`
- Bạn sẽ cần nó ở bước tiếp theo

---

## 📋 Bước 3: Setup Google Drive

### 3.1 Tạo Folder gốc
1. Vào Google Drive
2. Tạo folder mới: `Khóa học 2K8` (hoặc tên bạn muốn)
3. Upload TẤT CẢ file khóa học vào folder này

### 3.2 Share folder với Service Account
1. Click **Share** trên folder
2. Dán **email Service Account** (từ bước 2.3)
3. Chọn quyền: **Editor**
4. **Bỏ tick** "Notify people" (không cần gửi email)
5. Click **Share**

✅ **Quan trọng:** Service Account phải có quyền trên folder cha thì mới cấp quyền cho file con được!

### 3.3 Lấy File ID cho từng khóa học
Với mỗi file trong Drive:
1. Click phải file → **Get link**
2. URL có dạng: `https://drive.google.com/file/d/[FILE_ID]/view`
3. Copy phần `[FILE_ID]`

Ví dụ:
```
URL: https://drive.google.com/file/d/1A0F4Lei-N24fshIt-_Mcl2XJu2ZDnVzkWaP8zfF4HbM/view
File ID: 1A0F4Lei-N24fshIt-_Mcl2XJu2ZDnVzkWaP8zfF4HbM
```

---

## 📋 Bước 4: Setup Code

### 4.1 Copy credentials file
1. Đổi tên file JSON download về thành: `google-drive-sa.json`
2. Copy vào: `d:\web\edtech-platform\server\credentials\google-drive-sa.json`

```powershell
# Tạo thư mục
mkdir server\credentials

# Copy file (thay đổi path của file download)
copy "C:\Users\admin\Downloads\edtech-xxx.json" "server\credentials\google-drive-sa.json"
```

### 4.2 Apply database migration
Chạy SQL migration để thêm bảng mới:

```powershell
cd server
# Cách 1: Qua Supabase SQL Editor
# - Copy nội dung file: prisma/migrations/manual_add_drive.sql
# - Paste vào Supabase SQL Editor
# - Execute

# Cách 2: Qua psql (nếu có)
psql $DATABASE_URL -f prisma/migrations/manual_add_drive.sql
```

### 4.3 Generate Prisma Client
```powershell
cd server
npx prisma generate
```

### 4.4 Restart TypeScript Server (trong VS Code)
1. Press `Ctrl+Shift+P`
2. Gõ: `TypeScript: Restart TS Server`
3. Enter

---

## 📋 Bước 5: Map Courses với Drive File IDs

### 5.1 Cập nhật database
Thêm `driveFileId` cho từng khóa học:

```sql
-- Update từng course với Drive File ID tương ứng
UPDATE "Course" 
SET "driveFileId" = '1AegKsQ19L7Ake91wS0l4MJjOtAnnbwGAJhUx-6ldJD8'
WHERE id = 'course_id_1';

UPDATE "Course" 
SET "driveFileId" = '1KduBFRvVHOdBD-urcH6Lq_dDsdIGacGMARBZGJ4VJww'
WHERE id = 'course_id_2';

-- ... Làm tương tự cho tất cả courses
```

### 5.2 Script hỗ trợ (optional)
Tạo file `server/scripts/update-drive-ids.ts`:

```typescript
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// Mapping courseId → driveFileId
const mapping = [
    { courseId: 'course_1', driveFileId: '1AegKsQ19L7Ake91wS0l4MJjOtAnnbwGAJhUx-6ldJD8' },
    { courseId: 'course_2', driveFileId: '1KduBFRvVHOdBD-urcH6Lq_dDsdIGacGMARBZGJ4VJww' },
    // ... thêm tất cả
];

async function updateDriveIds() {
    for (const item of mapping) {
        await prisma.course.update({
            where: { id: item.courseId },
            data: { driveFileId: item.driveFileId }
        });
        console.log(`✓ Updated ${item.courseId}`);
    }
}

updateDriveIds();
```

---

## 📋 Bước 6: Test

### 6.1 Test Drive Service
Chỉnh sửa `server/src/scripts/test-drive.ts`:

```typescript
const TEST_FILE_ID = '1A0F4Lei-N24fshIt...'; // File ID thật
const TEST_EMAIL = 'your-test@gmail.com'; // Email test của bạn
```

Chạy test:
```powershell
cd server
npx ts-node src/scripts/test-drive.ts
```

**Kết quả mong đợi:**
```
✓ Service is ready
✓ Permission granted successfully
```

### 6.2 Kiểm tra email
1. Mở Gmail của bạn
2. Tìm email từ Google Drive
3. Click "Open in Drive"
4. Verify bạn có thể xem file

### 6.3 Test với thanh toán thật
1. Tạo đơn hàng test trên website
2. Thanh toán qua MB Bank QR
3. Chờ webhook từ Casso/SePay
4. Kiểm tra logs:

```powershell
# Xem logs trên Render
# Dashboard → Your Service → Logs

# Tìm dòng:
[Auto Drive] Granting 3 file permissions to customer@gmail.com
[Auto Drive] ✓ Success: 3, ✗ Failed: 0
```

5. Kiểm tra database:
```sql
SELECT * FROM "DrivePermissionLog" 
ORDER BY "createdAt" DESC 
LIMIT 10;
```

---

## 📋 Bước 7: Deploy lên Production

### 7.1 Upload credentials lên Render
1. Vào Render Dashboard
2. Chọn service `edtech-platform-server`
3. **Environment** → **Secret Files**
4. Click **Add Secret File**
5. Filename: `/etc/secrets/google-drive-sa.json`
6. Content: Paste toàn bộ nội dung file JSON
7. Save

### 7.2 Set environment variable
Thêm vào Render Environment:
```
GOOGLE_DRIVE_CREDENTIALS_PATH=/etc/secrets/google-drive-sa.json
```

### 7.3 Deploy code
```powershell
git add .
git commit -m "feat: Add Google Drive auto-permission system"
git push origin main
```

### 7.4 Apply migration trên production
1. Vào Supabase Dashboard
2. **SQL Editor**
3. Copy nội dung `prisma/migrations/manual_add_drive.sql`
4. Execute

---

## 🔍 Monitoring & Troubleshooting

### Xem logs Drive permissions
```sql
-- Tất cả permissions trong 24h qua
SELECT 
    dl.*,
    u.email,
    o."paymentCode"
FROM "DrivePermissionLog" dl
JOIN "User" u ON dl."userId" = u.id
JOIN "Order" o ON dl."orderId" = o.id
WHERE dl."createdAt" > NOW() - INTERVAL '24 hours'
ORDER BY dl."createdAt" DESC;
```

### Các lỗi thường gặp

#### ❌ "Service not initialized"
**Nguyên nhân:** File credentials không tìm thấy

**Giải pháp:**
```bash
# Kiểm tra file có tồn tại
ls server/credentials/google-drive-sa.json

# Kiểm tra path trong code
# google-drive.service.ts line ~30
```

#### ❌ "File not found (404)"
**Nguyên nhân:** File ID sai hoặc Service Account không có quyền

**Giải pháp:**
1. Verify File ID đúng
2. Kiểm tra Service Account đã được share folder chưa
3. Test bằng cách share thử 1 file public

#### ❌ "Invalid email (400)"
**Nguyên nhân:** Email không hợp lệ hoặc không phải Gmail

**Giải pháp:**
1. Validate email trước khi cấp quyền
2. Chỉ chấp nhận Gmail (@gmail.com)

#### ❌ "Quota exceeded"
**Nguyên nhân:** Vượt giới hạn API (10,000 requests/100s)

**Giải pháp:**
1. Implement rate limiting
2. Sử dụng queue (Bull/Redis)
3. Request tăng quota tại Google Cloud Console

---

## 📊 Dashboard Admin (Tương lai)

Tạo trang admin để theo dõi:

```typescript
// API endpoint
app.get('/api/admin/drive-stats', async (req, res) => {
    const stats = await prisma.drivePermissionLog.groupBy({
        by: ['status'],
        _count: true,
        where: {
            createdAt: {
                gte: new Date(Date.now() - 24 * 60 * 60 * 1000)
            }
        }
    });
    
    res.json(stats);
});
```

---

## ✅ Checklist hoàn thành

- [ ] Tạo Google Cloud Project
- [ ] Enable Drive API
- [ ] Tạo Service Account + Download JSON
- [ ] Upload file `google-drive-sa.json`
- [ ] Share folder Drive với Service Account
- [ ] Lấy tất cả File IDs
- [ ] Apply database migration
- [ ] Generate Prisma Client
- [ ] Map courses với Drive File IDs
- [ ] Test local
- [ ] Deploy lên production
- [ ] Test end-to-end

---

## 📞 Support

Nếu gặp vấn đề, kiểm tra:

1. ✅ File credentials đúng path
2. ✅ Service Account có quyền trên folder
3. ✅ File IDs chính xác
4. ✅ Database migration đã chạy
5. ✅ Prisma Client đã generate

**Log files:**
- Local: Terminal output
- Production: Render Dashboard → Logs

Hết! 🎉
