# 📌 HÀNH ĐỘNG NGAY - Google Drive Setup

## ⚡ BẮT ĐẦU TỪ ĐÂY

Bạn cần làm **8 bước** để hoàn thiện hệ thống tự động cấp quyền Google Drive.

**Thời gian:** 60-90 phút  
**Độ khó:** ⭐⭐⭐ (Trung bình)

---

## 📋 ROADMAP

```
[ ] Bước A: Setup Google Cloud (15 phút)
[ ] Bước B: Setup Google Drive (10 phút)
[ ] Bước C: Install Credentials (5 phút)
[ ] Bước D: Update Database (5 phút)
[ ] Bước E: Map File IDs (15-30 phút)
[ ] Bước F: Test Local (5 phút)
[ ] Bước G: Deploy Production (10 phút)
[ ] Bước H: Test End-to-End (5 phút)
```

---

## 🎯 BƯỚC 1: ĐỌC HƯỚNG DẪN

Mở file này và làm theo từng bước:

### 📖 **TODO_GOOGLE_DRIVE_SETUP.md** ← BẮT ĐẦU ĐỌC TỪ ĐÂY

File này có:
- ✅ Checklist chi tiết từng bước
- ✅ Screenshot instructions
- ✅ Command lines copy/paste
- ✅ Troubleshooting guide

---

## 🚀 BƯỚC 2: LÀM THEO CHECKLIST

Làm lần lượt từ Bước A → H trong `TODO_GOOGLE_DRIVE_SETUP.md`

**Quan trọng:**
- ✅ Tick (check) ✓ mỗi bước sau khi hoàn thành
- ✅ Đừng skip bước nào
- ✅ Test sau mỗi bước quan trọng

---

## 📚 TÀI LIỆU THAM KHẢO

### 🔥 Chính (Phải đọc)
1. **TODO_GOOGLE_DRIVE_SETUP.md** - Chi tiết từng bước (ĐỌC NGAY!)
2. **QUICKSTART_DRIVE.md** - Tóm tắt nhanh

### 📖 Bổ sung (Nếu cần hiểu sâu)
3. **SETUP_GOOGLE_DRIVE.md** - Technical details
4. **GETTING_STARTED_DRIVE.md** - Overview & FAQ
5. **GOOGLE_DRIVE_AUTO_PERMISSION_PLAN.md** - Full plan

---

## ⏱️ TIMELINE

| Thời điểm | Việc cần làm |
|-----------|--------------|
| **Bây giờ** | Đọc `TODO_GOOGLE_DRIVE_SETUP.md` |
| **+15 phút** | Hoàn thành Google Cloud setup |
| **+30 phút** | Hoàn thành Google Drive setup |
| **+40 phút** | Hoàn thành database & mapping |
| **+50 phút** | Test local thành công |
| **+60 phút** | Deploy production |
| **+70 phút** | Test end-to-end |
| **DONE!** | 🎉 Hệ thống hoạt động tự động |

---

## 🆘 NẾU GẶP VẤN ĐỀ

### Lỗi thường gặp:

**1. TypeScript errors về `driveFileId`**
```powershell
cd server
npx prisma generate
# Sau đó restart VS Code
```

**2. File credentials không tìm thấy**
```powershell
# Kiểm tra file có tồn tại
Test-Path server\credentials\google-drive-sa.json
# Nếu FALSE → làm lại Bước C
```

**3. Service Account không có quyền**
- Quay lại Google Drive
- Re-share folder cho Service Account
- Kiểm tra email Service Account có đúng không

### 💬 Cần hỗ trợ thêm?

Cung cấp thông tin:
1. Bước nào gặp vấn đề?
2. Error message cụ thể?
3. Screenshot nếu có?

---

## ✅ KIỂM TRA CUỐI CÙNG

Sau khi làm xong tất cả, verify:

```sql
-- Supabase SQL Editor
-- 1. Check có DrivePermissionLog table
SELECT * FROM "DrivePermissionLog" LIMIT 1;

-- 2. Check courses có driveFileId
SELECT COUNT(*) FROM "Course" WHERE "driveFileId" IS NOT NULL;

-- 3. Xem log permissions gần nhất
SELECT 
    "userEmail", 
    status, 
    "createdAt" 
FROM "DrivePermissionLog" 
ORDER BY "createdAt" DESC 
LIMIT 5;
```

---

## 🎊 HOÀN THÀNH!

Nếu test end-to-end thành công:
- ✅ Thanh toán → Nhận quyền Drive trong < 10 giây
- ✅ Email tự động gửi
- ✅ Log vào database

→ **HỆ THỐNG ĐÃ SỐNG!** 🚀

---

## 🎯 ACTION NOW

1. **MỞ FILE:** `TODO_GOOGLE_DRIVE_SETUP.md`
2. **ĐỌC:** Bước A
3. **LÀM:** Follow instructions
4. **REPEAT:** Cho đến Bước H

**Estimated time to completion:** 60-90 phút

**LET'S GO!** 💪

---

_Last updated: 2026-01-16_
