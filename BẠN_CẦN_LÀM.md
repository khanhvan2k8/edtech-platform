# 🎯 PHẦN BẠN PHẢI LÀM (Không thể tự động)

AI đã làm xong phần automation. Bây giờ còn **3 việc** bạn phải làm thủ công:

---

## ✅ ĐÃ LÀM XONG (bởi AI)

- ✅ Code hoàn chỉnh (google-drive.service.ts, payment.service.ts, etc.)
- ✅ Database schema updated
- ✅ Scripts automation:
  - `auto-update-database.ts` - Tự động update database
  - `list-courses.ts` - List tất cả courses
  - `map-drive-file-ids.ts` - Template để map File IDs
  - `deploy-google-drive.ps1` - All-in-one deployment
- ✅ Documentation đầy đủ
- ✅ Test scripts sẵn sàng

---

## 📝 PHẦN BẠN CẦN LÀM (3 việc chính)

### ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
### 🔴 VIỆC 1: Tạo Google Cloud Service Account (15 phút)
### ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

**Tại sao cần:** Để có credentials file cho Google Drive API

#### Bước 1.1: Truy cập Google Cloud Console
```
🌐 Mở browser: https://console.cloud.google.com
🔐 Đăng nhập Gmail của bạn
```

#### Bước 1.2: Tạo Project mới
```
1. Click "Select a project" (góc trên bên trái)
2. Click "NEW PROJECT"
3. Điền:
   Project name: EdTech-Drive-Bot
   Location: No organization
4. Click "CREATE"
5. Đợi 5-10 giây
6. Click "SELECT PROJECT" sau khi tạo xong
```

#### Bước 1.3: Enable Google Drive API
```
1. Click ☰ Menu (góc trên trái) → APIs & Services → Library
2. Tìm kiếm: "Google Drive API"
3. Click vào kết quả đầu tiên
4. Click "ENABLE"
5. Đợi enable xong
```

#### Bước 1.4: Tạo Service Account
```
1. Click ☰ Menu → IAM & Admin → Service Accounts
2. Click "+ CREATE SERVICE ACCOUNT"
3. Điền:
   Service account name: edtech-drive-bot
   Service account ID: (tự động)
   Description: Auto grant Drive permissions
4. Click "CREATE AND CONTINUE"
5. Click "CONTINUE" (skip grant access)
6. Click "DONE"
```

#### Bước 1.5: Download JSON Credentials
```
1. Trong danh sách Service Accounts, click vào "edtech-drive-bot"
2. Click tab "KEYS"
3. Click "ADD KEY" → "Create new key"
4. Chọn "JSON"
5. Click "CREATE"

→ File JSON sẽ tự động download (tên dạng: edtech-xxx-xxx.json)
```

#### Bước 1.6: Copy Service Account Email
```
📧 Trong trang Service Account details, copy email:
   edtech-drive-bot@watchful-ripple-440816-u3.iam.gserviceaccount.com

⚠️ LƯU EMAIL NÀY! Bạn sẽ cần ở Việc 2
```

#### Bước 1.7: Install Credentials File
```powershell
# Mở PowerShell tại thư mục dự án
cd d:\web\edtech-platform

# Copy file JSON vừa download vào project
# Thay đổi path của file download
Copy-Item "C:\Users\admin\Downloads\edtech-xxx-xxx.json" "server\credentials\google-drive-sa.json"

# Verify
Get-Content server\credentials\google-drive-sa.json | Select-Object -First 3
```

**✅ Kết quả mong đợi:**
```json
{
  "type": "service_account",
  "project_id": "edtech-xxx",
  ...
```

---

### ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
### 🔴 VIỆC 2: Setup Google Drive & Lấy File IDs (20-30 phút)
### ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

**Tại sao cần:** Để share files và lấy File IDs

#### Bước 2.1: Tạo Folder trên Google Drive
```
1. 🌐 Mở: https://drive.google.com
2. Đăng nhập Gmail (cùng account quản lý khóa học)
3. Click "New" → "Folder"
4. Tên: "Khóa học 2K8"
5. Click "Create"
```

#### Bước 2.2: Upload Files Khóa Học
```
1. Mở folder "Khóa học 2K8"
2. Kéo thả TẤT CẢ file khóa học vào
   (hoặc click "New" → "File upload")
3. Đợi upload xong

💡 Đặt tên file rõ ràng:
   - TOAN_2K8_NGUYEN_QUOC_CHI.zip
   - LY_2K8_VU_NGOC_ANH.zip
   - etc.
```

#### Bước 2.3: Share Folder cho Service Account
```
1. Click phải folder "Khóa học 2K8" → "Share"
2. Paste Service Account Email (từ Việc 1.6):
   edtech-drive-bot@watchful-ripple-440816-u3.iam.gserviceaccount.com
3. Chọn quyền: "Editor"
4. BỎ TICK "Notify people"
5. Click "Share"

✅ Verify: Folder có icon "Shared"
```

#### Bước 2.4: Lấy File ID cho TỪNG file
```
Lặp lại cho MỖI file khóa học:

1. Click phải file → "Get link" hoặc "Share"
2. Click "Copy link"
3. URL có dạng:
   https://drive.google.com/file/d/[FILE_ID]/view
4. Copy phần [FILE_ID]
5. Ghi vào Excel hoặc notepad

VÍ DỤ:
URL: https://drive.google.com/file/d/1A0F4Lei-N24fshIt-_Mcl2XJu2ZDnVzkWaP8zfF4HbM/view
File ID: 1A0F4Lei-N24fshIt-_Mcl2XJu2ZDnVzkWaP8zfF4HbM
```

#### 💡 TEMPLATE EXCEL để track:

| Tên file | Course Title trong DB | Drive File ID | Done |
|----------|----------------------|---------------|------|
| TOAN_2K8.zip | 2K8 THẦY NGUYỄN... | 1A0F4Lei... | ⬜ |
| LY_2K8.zip | 2K8 THẦY VŨ NGỌC... | 1KduBFRv... | ⬜ |
| ... | ... | ... | ⬜ |

---

### ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
### 🔴 VIỆC 3: Upload Credentials lên Render (5 phút)
### ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

**Tại sao cần:** Để server production có thể dùng Google Drive API

#### Bước 3.1: Truy cập Render Dashboard
```
1. 🌐 Mở: https://dashboard.render.com
2. Đăng nhập
3. Chọn service: edtech-platform-server
```

#### Bước 3.2: Add Secret File
```
1. Click tab "Environment"
2. Scroll xuống "Secret Files"
3. Click "Add Secret File"
4. Điền:
   Filename: /etc/secrets/google-drive-sa.json
   Contents: [Copy toàn bộ nội dung file server\credentials\google-drive-sa.json]
5. Click "Save Changes"
```

**💡 Cách copy nội dung file:**
```powershell
# PowerShell
Get-Content server\credentials\google-drive-sa.json | Set-Clipboard
# Sau đó Ctrl+V vào Render
```

#### Bước 3.3: (Optional) Add Environment Variable
```
Trong "Environment Variables", thêm:
Key: GOOGLE_DRIVE_CREDENTIALS_PATH
Value: /etc/secrets/google-drive-sa.json

Click "Save Changes"
```

---

## 🤖 SAU ĐÓ CHẠY AUTOMATION

Sau khi làm xong 3 việc trên, chạy script automation:

### Option 1: Chạy All-in-One Script
```powershell
cd d:\web\edtech-platform
.\deploy-google-drive.ps1
```

### Option 2: Chạy từng bước thủ công
```powershell
cd server

# 1. Update database
npx ts-node scripts/auto-update-database.ts

# 2. List courses (để biết courseId)
npx ts-node scripts/list-courses.ts
# → Output: scripts/courses-list.json

# 3. Edit mapping file
code scripts/map-drive-file-ids.ts
# → Thêm courseId và driveFileId từ Excel/notepad

# 4. Run mapping
npx ts-node scripts/map-drive-file-ids.ts

# 5. Test Drive service
npx ts-node src/scripts/test-drive.ts
# → Nhớ sửa TEST_EMAIL và TEST_FILE_ID trước khi chạy

# 6. Commit & push
cd ..
git add .
git commit -m "feat: Google Drive auto-permission integration"
git push origin main
```

---

## ✅ CHECKLIST CUỐI CÙNG

Tick ✓ vào khi hoàn thành:

### Google Cloud
- [ ] Project "EdTech-Drive-Bot" đã tạo
- [ ] Google Drive API đã enable
- [ ] Service Account đã tạo
- [ ] File JSON credentials đã download
- [ ] Service Account email đã copy
- [ ] File `google-drive-sa.json` đã có trong `server/credentials/`

### Google Drive
- [ ] Folder "Khóa học 2K8" đã tạo
- [ ] Files khóa học đã upload
- [ ] Folder đã share cho Service Account
- [ ] Tất cả File IDs đã lấy (ghi vào Excel/notepad)

### Render
- [ ] Credentials đã upload lên Render Secret Files
- [ ] Path: `/etc/secrets/google-drive-sa.json`

### Automation
- [ ] Script `auto-update-database.ts` đã chạy thành công
- [ ] File `courses-list.json` đã được tạo
- [ ] File `map-drive-file-ids.ts` đã edit với File IDs
- [ ] Script mapping đã chạy thành công
- [ ] Test Drive service thành công (nhận email)

### Deployment
- [ ] Code đã commit
- [ ] Code đã push lên GitHub
- [ ] Render đã deploy xong
- [ ] Test end-to-end thành công

---

## 🆘 NẾU GẶP VẤN ĐỀ

### ❌ "Không thấy Service Account trong chia sẻ"
→ Copy lại email Service Account, paste chính xác

### ❌ "File ID không work"
→ Kiểm tra lại URL, đảm bảo copy đúng phần giữa `/d/` và `/view`

### ❌ "Test Drive service failed"
→ Check:
1. File credentials có đúng path không?
2. Service Account có quyền trên folder Drive không?
3. Email test có hợp lệ không?

---

## 🎉 KẾT QUẢ MONG ĐỢI

Sau khi hoàn thành:
✅ Khách thanh toán → Tự động nhận quyền Drive < 10 giây
✅ Không cần thao tác thủ công
✅ Log đầy đủ vào database
✅ Email tự động gửi

---

**Estimated time:** 40-50 phút (3 việc chính)

**BẮT ĐẦU TỪ VIỆC 1!** 👆
