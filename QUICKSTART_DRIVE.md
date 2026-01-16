# 🚀 QUICK START - Google Drive Setup (60 phút)

## 📝 TÓM TẮT CẦN LÀM

### 1. Google Cloud (15 phút) ☁️
```
→ https://console.cloud.google.com
→ Create Project "EdTech-Drive-Bot"
→ Enable "Google Drive API"
→ Create Service Account
→ Download JSON key
→ Copy Service Account email
```

### 2. Google Drive (10 phút) 📁
```
→ Tạo folder "Khóa học 2K8"
→ Upload files khóa học
→ Share folder cho Service Account email
→ Lấy File ID từng file
```

### 3. Install Credentials (3 phút) 🔐
```powershell
cd d:\web\edtech-platform
Copy-Item "Downloads\edtech-xxx.json" "server\credentials\google-drive-sa.json"
```

### 4. Update Database (5 phút) 🗄️
```sql
-- Supabase SQL Editor
-- Copy & Run: server/prisma/migrations/manual_add_drive.sql
```

### 5. Map File IDs (15 phút) 🗺️
```sql
UPDATE "Course" SET "driveFileId" = 'FILE_ID' WHERE id = 'course_id';
-- Repeat for all courses
```

### 6. Test Local (3 phút) 🧪
```powershell
cd server
npx ts-node src/scripts/test-drive.ts
# Check email → Should receive Google Drive notification
```

### 7. Deploy (10 phút) 🚀
```
Render → Secret Files → Add:
  /etc/secrets/google-drive-sa.json

git add . && git commit -m "feat: Drive integration" && git push
```

### 8. Test Production (5 phút) ✅
```
Make purchase → Check email → Verify access
```

---

## 🎯 KẾT QUẢ

✅ Khách thanh toán → Tự động nhận quyền Drive trong < 10 giây!

---

## 📚 Chi tiết đầy đủ

- `TODO_GOOGLE_DRIVE_SETUP.md` - Hướng dẫn chi tiết từng bước
- `SETUP_GOOGLE_DRIVE.md` - Technical documentation
- `GETTING_STARTED_DRIVE.md` - Overview & FAQ

---

**Bắt đầu ngay:** Mở `TODO_GOOGLE_DRIVE_SETUP.md` 👈
