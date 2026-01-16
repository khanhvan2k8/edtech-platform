# ✅ TODO: Hoàn thiện Google Drive Auto-Permission

**Mục tiêu:** Tự động cấp quyền Google Drive cho khách hàng sau khi thanh toán

**Thời gian ước tính:** 60-90 phút

---

## 📋 CHECKLIST HOÀN THIỆN

### ✅ PHẦN 1: Đã hoàn thành (bởi AI)

- [x] Viết code `google-drive.service.ts`
- [x] Tích hợp vào `payment.service.ts`
- [x] Cập nhật Prisma schema
- [x] Generate Prisma Client
- [x] Tạo migration SQL
- [x] Tạo test script
- [x] Viết documentation đầy đủ
- [x] Cập nhật .gitignore

---

## 🔥 PHẦN 2: CẦN BẠN LÀM (Step-by-step)

### BƯỚC A: Setup Google Cloud Project (15-20 phút) ⚡ QUAN TRỌNG

#### A1. Tạo Google Cloud Project
1. Mở trình duyệt, truy cập: https://console.cloud.google.com
2. Click **"New Project"** (góc trên bên phải)
3. Điền:
   - **Project name**: `EdTech-Drive-Bot`
   - **Location**: No organization
4. Click **"CREATE"**
5. Đợi vài giây → Project được tạo

#### A2. Enable Google Drive API
1. Ở project vừa tạo, click **"☰ Menu"** → **"APIs & Services"** → **"Library"**
2. Tìm kiếm: `Google Drive API`
3. Click vào kết quả đầu tiên
4. Click **"ENABLE"**
5. Đợi enable xong (vài giây)

#### A3. Tạo Service Account
1. Click **"☰ Menu"** → **"IAM & Admin"** → **"Service Accounts"**
2. Click **"+ CREATE SERVICE ACCOUNT"**
3. Điền:
   - **Service account name**: `edtech-drive-bot`
   - **Service account ID**: tự động generate
   - **Description**: `Auto grant Drive permissions`
4. Click **"CREATE AND CONTINUE"**
5. Skip "Grant access" → Click **"CONTINUE"**
6. Skip "Grant users access" → Click **"DONE"**

#### A4. Tạo và Download JSON Key
1. Trong danh sách Service Accounts, click vào **edtech-drive-bot** vừa tạo
2. Chọn tab **"KEYS"**
3. Click **"ADD KEY"** → **"Create new key"**
4. Chọn **JSON** → Click **"CREATE"**
5. File JSON tự động download về máy (tên dạng: `edtech-xxx-xxx.json`)

**⚠️ GHI CHÚ QUAN TRỌNG:**
- File này chứa private key, KHÔNG ĐƯỢC SHARE cho ai!
- Lưu file cẩn thận, bạn sẽ cần ở bước tiếp theo

#### A5. Copy Service Account Email
1. Trong trang Service Account details
2. Tìm field **"Email"** (dạng: `edtech-drive-bot@xxx.iam.gserviceaccount.com`)
3. **COPY EMAIL NÀY** - bạn sẽ cần ở Bước B

---

### BƯỚC B: Setup Google Drive (10-15 phút) 📁

#### B1. Tạo Folder gốc trên Google Drive
1. Mở Google Drive: https://drive.google.com
2. Đăng nhập bằng account quản lý khóa học
3. Click **"New"** → **"Folder"**
4. Tên folder: `Khóa học 2K8` (hoặc tên bạn muốn)
5. Click **"Create"**

#### B2. Upload files khóa học
1. Mở folder vừa tạo
2. Upload TẤT CẢ file khóa học vào
   - Kéo thả files vào
   - Hoặc click **"New"** → **"File upload"**
3. Đợi upload xong

**💡 TIP:** Đặt tên file rõ ràng, ví dụ:
- `TOAN_2K8_NGUYEN_QUOC_CHI.zip`
- `LY_2K8_VU_NGOC_ANH.zip`

#### B3. Share folder cho Service Account
1. Click phải vào folder **"Khóa học 2K8"** → **"Share"**
2. Paste **Service Account Email** (từ bước A5)
3. Chọn quyền: **"Editor"**
4. **BỎ TICK** ô "Notify people"
5. Click **"Share"** hoặc **"Send"**

**✅ Xác nhận:**
- Folder có icon "Shared" (biểu tượng người)
- Service Account xuất hiện trong danh sách "People with access"

#### B4. Lấy File ID cho mỗi file
Lặp lại cho TỪNG file:

1. Click phải file → **"Get link"** hoặc **"Share"**
2. Click **"Copy link"**
3. URL có dạng: `https://drive.google.com/file/d/[FILE_ID]/view`
4. Copy phần `[FILE_ID]`

**Ví dụ:**
```
URL: https://drive.google.com/file/d/1A0F4Lei-N24fshIt-_Mcl2XJu2ZDnVzkWaP8zfF4HbM/view
File ID: 1A0F4Lei-N24fshIt-_Mcl2XJu2ZDnVzkWaP8zfF4HbM
```

**💡 TIP:** Tạo bảng Excel để track:

| Tên file | Course ID trong DB | Drive File ID | Status |
|----------|-------------------|---------------|--------|
| Toán 2K8 | course_toan_qc    | 1A0F4Lei...   | ⬜     |
| Lý 2K8   | course_ly_vna     | 1KduBFRv...   | ⬜     |

---

### BƯỚC C: Cài đặt Credentials trên Server (5 phút) 🔐

#### C1. Đổi tên và copy file credentials
```powershell
# Mở PowerShell tại thư mục dự án
cd d:\web\edtech-platform

# Tạo thư mục credentials (nếu chưa có)
New-Item -ItemType Directory -Force -Path "server\credentials"

# Copy file JSON download từ Google Cloud
# Thay đổi path của file download
Copy-Item "C:\Users\admin\Downloads\edtech-xxx-xxx.json" "server\credentials\google-drive-sa.json"

# Kiểm tra file đã copy
Get-ChildItem server\credentials
```

**✅ Kết quả mong đợi:**
```
Mode    Name
----    ----
-a----  google-drive-sa.json
```

#### C2. Verify file JSON hợp lệ
```powershell
# Xem nội dung file (kiểm tra có hợp lệ không)
Get-Content server\credentials\google-drive-sa.json | Select-Object -First 5
```

Phải thấy:
```json
{
  "type": "service_account",
  "project_id": "edtech-xxx",
  "private_key_id": "...",
  ...
```

---

### BƯỚC D: Update Database Schema (5 phút) 🗄️

#### D1. Apply migration lên Production Database

**Option 1: Qua Supabase Dashboard (Khuyến nghị)**

1. Mở Supabase: https://supabase.com/dashboard
2. Chọn project của bạn
3. Click **"SQL Editor"** (menu bên trái)
4. Click **"New query"**
5. Copy toàn bộ nội dung file:
   ```
   d:\web\edtech-platform\server\prisma\migrations\manual_add_drive.sql
   ```
6. Paste vào SQL Editor
7. Click **"Run"** (hoặc Ctrl+Enter)
8. Chờ execute xong → Thấy "Success"

**Option 2: Qua psql command line**

```powershell
cd server

# Set DATABASE_URL từ .env
$env:DATABASE_URL = "your-supabase-connection-string"

# Chạy migration
psql $env:DATABASE_URL -f prisma/migrations/manual_add_drive.sql
```

#### D2. Verify migration thành công

```sql
-- Chạy trong Supabase SQL Editor
SELECT column_name, data_type 
FROM information_schema.columns 
WHERE table_name = 'Course' 
AND column_name = 'driveFileId';

-- Kết quả mong đợi:
-- driveFileId | text
```

```sql
-- Kiểm tra bảng DrivePermissionLog đã tạo
SELECT * FROM "DrivePermissionLog" LIMIT 1;

-- OK nếu không lỗi (có thể empty table)
```

---

### BƯỚC E: Map Courses với Drive File IDs (15-30 phút) 🗺️

#### E1. Lấy danh sách Course IDs hiện tại

```sql
-- Chạy trong Supabase SQL Editor
SELECT id, title, category, "driveFileId"
FROM "Course"
ORDER BY category, title;
```

#### E2. Update từng course với File ID

**Template SQL:**
```sql
UPDATE "Course" 
SET "driveFileId" = 'PASTE_FILE_ID_HERE'
WHERE id = 'PASTE_COURSE_ID_HERE';
```

**Ví dụ cụ thể:**
```sql
-- Course Toán 2K8 - Nguyễn Quốc Chí
UPDATE "Course" 
SET "driveFileId" = '1AegKsQ19L7Ake91wS0l4MJjOtAnnbwGAJhUx-6ldJD8'
WHERE title LIKE '%NGUYỄN QUỐC CHÍ%' AND title LIKE '%2K8%';

-- Course Lý 2K8 - Vũ Ngọc Anh
UPDATE "Course" 
SET "driveFileId" = '1KduBFRvVHOdBD-urcH6Lq_dDsdIGacGMARBZGJ4VJww'
WHERE title LIKE '%VŨ NGỌC ANH%';

-- Lặp lại cho TẤT CẢ courses...
```

**💡 TIP:** Sử dụng Excel sheet từ Bước B4, tạo công thức:
```excel
= CONCATENATE("UPDATE \"Course\" SET \"driveFileId\" = '", C2, "' WHERE id = '", B2, "';")
```
Rồi copy tất cả SQL statements và chạy một lượt.

#### E3. Verify mapping thành công

```sql
-- Đếm số courses đã có driveFileId
SELECT 
    COUNT(*) FILTER (WHERE "driveFileId" IS NOT NULL) as mapped,
    COUNT(*) FILTER (WHERE "driveFileId" IS NULL) as unmapped,
    COUNT(*) as total
FROM "Course";

-- Kết quả mong đợi:
-- mapped: 40, unmapped: 0, total: 40
```

---

### BƯỚC F: Test Local (5-10 phút) 🧪

#### F1. Restart TypeScript Server trong VS Code
1. Mở VS Code
2. Press `Ctrl + Shift + P`
3. Gõ: `TypeScript: Restart TS Server`
4. Enter

**✅ Lỗi TypeScript sẽ biến mất**

#### F2. Chỉnh sửa test script

Mở file: `server\src\scripts\test-drive.ts`

Sửa dòng 27-28:
```typescript
const TEST_FILE_ID = '1A0F4Lei-N24fshIt-_Mcl2XJu2ZDnVzkWaP8zfF4HbM'; // Thay bằng File ID thật
const TEST_EMAIL = 'your-email@gmail.com'; // Thay bằng Gmail của bạn
```

#### F3. Chạy test

```powershell
cd server
npx ts-node src/scripts/test-drive.ts
```

**✅ Kết quả mong đợi:**
```
============================================================
🧪 TESTING GOOGLE DRIVE SERVICE
============================================================

1️⃣  Checking if Drive service is ready...
   Status: ✓ Ready

2️⃣  Testing permission grant...
   Granting permission to: your-email@gmail.com
   File ID: 1A0F4Lei...
   ✓ Success! Permission ID: 12345678901234567890

✅ TEST PASSED!

Next steps:
   1. Check email your-email@gmail.com
   2. You should receive Google Drive notification
   3. Try opening the file
============================================================
```

#### F4. Kiểm tra Email

1. Mở Gmail của bạn (email đã dùng test)
2. Tìm email từ **Google Drive** (subject: "... has invited you...")
3. Click **"Open"** hoặc **"Open in Drive"**
4. Verify bạn có thể xem file

**✅ Nếu OK → Test thành công!**

---

### BƯỚC G: Deploy lên Production (10-15 phút) 🚀

#### G1. Upload credentials lên Render

1. Mở Render Dashboard: https://dashboard.render.com
2. Chọn service **edtech-platform-server**
3. Click tab **"Environment"**
4. Scroll xuống **"Secret Files"**
5. Click **"Add Secret File"**
6. Điền:
   - **Filename**: `/etc/secrets/google-drive-sa.json`
   - **Contents**: Copy toàn bộ nội dung file `server\credentials\google-drive-sa.json`
7. Click **"Save Changes"**

#### G2. Thêm Environment Variable (Optional)

Trong **"Environment Variables"**, thêm:
```
GOOGLE_DRIVE_CREDENTIALS_PATH=/etc/secrets/google-drive-sa.json
```

Click **"Save Changes"**

#### G3. Commit và Push code

```powershell
cd d:\web\edtech-platform

# Kiểm tra thay đổi
git status

# Add tất cả files mới
git add .

# Commit
git commit -m "feat: Add Google Drive auto-permission system

- Add google-drive.service.ts for Drive API integration
- Update payment.service.ts with auto-permission grant
- Add DrivePermissionLog model for tracking
- Add driveFileId to Course model
- Complete documentation and setup guides"

# Push lên GitHub
git push origin main
```

#### G4. Verify deployment

1. Vào Render Dashboard → Logs
2. Đợi deploy xong
3. Tìm dòng log:
   ```
   [Google Drive] Service initialized successfully ✓
   ```

**✅ Nếu thấy → Deploy thành công!**

---

### BƯỚC H: Test End-to-End trên Production (10 phút) 🎯

#### H1. Tạo đơn hàng test

1. Mở website production: `https://edtech-platform-six.vercel.app`
2. Đăng nhập
3. Chọn 1 khóa học (course đã có driveFileId)
4. Checkout → Nhập Gmail test của bạn
5. **Quan trọng:** Ghi nhớ Payment Code (dạng `KH_ABC123`)

#### H2. Thanh toán test

**Nếu dùng Casso/SePay thật:**
- Chuyển khoản MB Bank với nội dung có Payment Code

**Nếu test thủ công:**
```powershell
# Gọi webhook thủ công
curl -X POST https://your-server.onrender.com/api/payment/webhook `
  -H "Content-Type: application/json" `
  -d '{
    "amount": 39000,
    "description": "Thanh toan KH_ABC123",
    "transaction_id": "TEST123"
  }'
```

#### H3. Kiểm tra kết quả

**1. Check Logs trên Render:**
```
[Payment Webhook] Processing: Thanh toan KH_ABC123 - 39000
[Auto Drive] Starting permission grant for test@gmail.com
[Auto Drive] Granting 1 file permissions to test@gmail.com
[Google Drive] ✓ Permission granted: 12345...
[Auto Drive] ✓ Success: 1, ✗ Failed: 0
[Payment Webhook] Successfully processed order...
```

**2. Check Email:**
- Mở Gmail test
- Tìm email từ Google Drive
- Tìm email từ platform

**3. Check Database:**
```sql
SELECT * FROM "DrivePermissionLog" 
ORDER BY "createdAt" DESC 
LIMIT 1;

-- Verify:
-- - userEmail = Gmail test
-- - status = 'SUCCESS'
-- - fileIds có file
```

**✅ Nếu tất cả OK → HOÀN THÀNH!** 🎉

---

## 🎉 KẾT QUẢ CUỐI CÙNG

Sau khi hoàn thành tất cả bước trên:

### ✅ Hệ thống sẽ:
1. ✅ Tự động nhận webhook từ Casso/SePay khi khách thanh toán
2. ✅ Tự động cấp quyền Google Drive cho Gmail khách hàng
3. ✅ Gửi email thông báo (từ Google + từ platform)
4. ✅ Log tất cả vào database
5. ✅ Retry tự động nếu lỗi

### 🚀 Khách hàng trải nghiệm:
1. Thanh toán xong
2. Nhận 2 emails trong vòng < 10 giây
3. Click vào link → Truy cập ngay khóa học
4. **KHÔNG CẦN chờ admin duyệt thủ công!**

---

## 📊 Monitoring (Optional)

### Query hữu ích:

**1. Xem permissions hôm nay:**
```sql
SELECT 
    COUNT(*) as total,
    COUNT(*) FILTER (WHERE status = 'SUCCESS') as success,
    COUNT(*) FILTER (WHERE status = 'FAILED') as failed
FROM "DrivePermissionLog"
WHERE "createdAt" > CURRENT_DATE;
```

**2. Xem chi tiết permissions:**
```sql
SELECT 
    dl."userEmail",
    dl.status,
    dl."createdAt",
    o."paymentCode",
    u.name
FROM "DrivePermissionLog" dl
JOIN "Order" o ON dl."orderId" = o.id
JOIN "User" u ON dl."userId" = u.id
ORDER BY dl."createdAt" DESC
LIMIT 20;
```

---

## 🆘 Troubleshooting

### ❌ Lỗi: "Service not initialized"
**Nguyên nhân:** File credentials không tìm thấy

**Giải pháp:**
```powershell
# Kiểm tra file tồn tại
Test-Path server\credentials\google-drive-sa.json

# Nếu FALSE → quay lại Bước C
```

### ❌ Lỗi: "File not found (404)"
**Nguyên nhân:** File ID sai hoặc Service Account không có quyền

**Giải pháp:**
1. Verify File ID (copy lại từ Drive)
2. Check Service Account có trong "Shared with" không
3. Re-share folder

### ❌ Lỗi: "Invalid email"
**Nguyên nhân:** Email không hợp lệ

**Giải pháp:**
- Chỉ dùng Gmail (@gmail.com)
- Kiểm tra email trong database có đúng không

---

## ✅ CHECKLIST CUỐI CÙNG

Trước khi kết thúc, check lại:

- [ ] Google Cloud Project đã tạo
- [ ] Drive API đã enable
- [ ] Service Account đã tạo
- [ ] File `google-drive-sa.json` đã có trong `server/credentials/`
- [ ] Folder Drive đã share cho Service Account
- [ ] Tất cả File IDs đã lấy
- [ ] Database migration đã chạy thành công
- [ ] Tất cả courses đã có `driveFileId`
- [ ] Test local thành công (nhận được email)
- [ ] Credentials đã upload lên Render
- [ ] Code đã push lên GitHub
- [ ] Deploy production thành công
- [ ] Test end-to-end thành công

**Nếu tất cả ✅ → BẠN ĐÃ HOÀN THÀNH! 🎊**

---

## 📞 Cần hỗ trợ?

Nếu gặp vấn đề ở bước nào:
1. Đọc lại hướng dẫn bước đó
2. Check logs (Render Dashboard → Logs)
3. Check database với SQL queries
4. Hỏi AI với thông tin cụ thể về lỗi

**Good luck!** 💪
