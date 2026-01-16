# 🚀 Kế hoạch tự động cấp quyền Google Drive

## 📋 Tổng quan hệ thống

### Luồng hoạt động tự động
```
1. Khách hàng chọn khóa học → Tạo đơn hàng (Order)
2. Khách hàng nhập Gmail → Lưu vào User
3. Khách hàng thanh toán MB Bank QR
4. Casso/SePay gửi webhook → Server nhận thông báo
5. ✨ **TỰ ĐỘNG CẤP QUYỀN GOOGLE DRIVE** cho Gmail khách hàng
6. Gửi email thông báo + link truy cập
```

---

## 🔧 Các bước triển khai

### BƯỚC 1: Thiết lập Google Drive API

#### 1.1 Tạo Google Cloud Project
1. Truy cập: https://console.cloud.google.com
2. Tạo project mới: **"EdTech-Drive-Automation"**
3. Enable **Google Drive API**:
   - Search "Google Drive API" → Enable

#### 1.2 Tạo Service Account
1. Vào **IAM & Admin** → **Service Accounts**
2. **Create Service Account**:
   - Name: `edtech-drive-bot`
   - Description: `Service account for auto-granting Drive permissions`
3. Tạo **JSON Key**:
   - Click vào service account vừa tạo
   - **Keys** → **Add Key** → **Create new key** → JSON
   - Download file JSON (Ví dụ: `edtech-drive-bot-credentials.json`)

#### 1.3 Chia sẻ Folder Google Drive cho Service Account
1. Tạo **Folder gốc** chứa TẤT CẢ khóa học trên Google Drive
   - Ví dụ: `Khóa học 2K8`
2. **Thêm Service Account email** vào folder:
   - Click **Share** folder
   - Thêm email Service Account (dạng: `edtech-drive-bot@xxx.iam.gserviceaccount.com`)
   - Quyền: **Editor** hoặc **Content Manager**
3. **Upload tất cả file khóa học** vào folder này

#### 1.4 Lưu trữ credentials
- Copy file `edtech-drive-bot-credentials.json` vào:
  ```
  d:\web\edtech-platform\server\credentials\google-drive-sa.json
  ```
- **QUAN TRỌNG**: Thêm vào `.gitignore`:
  ```
  server/credentials/
  *.json
  ```

---

### BƯỚC 2: Mapping khóa học với File ID Google Drive

#### 2.1 Lấy File ID từ Google Drive
- Với mỗi file trong Drive, File ID nằm trong URL:
  ```
  https://drive.google.com/file/d/[FILE_ID]/view
  ```
- Ví dụ: `1A0F4Lei-N24fshIt-_Mcl2XJu2ZDnVzkWaP8zfF4HbM`

#### 2.2 Cập nhật Database Schema
Thêm trường `driveFileId` vào bảng `Course`:

```sql
-- Migration: Thêm driveFileId vào Course
ALTER TABLE "Course" ADD COLUMN "driveFileId" TEXT;
```

#### 2.3 Import data mapping
Tạo script để map course với Drive File ID:

```json
[
  {
    "courseId": "course_toan_qc",
    "driveFileId": "1AegKsQ19L7Ake91wS0l4MJjOtAnnbwGAJhUx-6ldJD8"
  },
  {
    "courseId": "course_ly_vna",
    "driveFileId": "1KduBFRvVHOdBD-urcH6Lq_dDsdIGacGMARBZGJ4VJww"
  }
  // ... các khóa học khác
]
```

---

### BƯỚC 3: Code Implementation

#### 3.1 Cài đặt thư viện Google Drive API
```bash
cd server
npm install googleapis
```

#### 3.2 Tạo `google-drive.service.ts`
Service này sẽ:
- Kết nối Google Drive API qua Service Account
- Cấp quyền `reader` cho Gmail khách hàng
- Xử lý lỗi và retry nếu cần

```typescript
// server/src/services/google-drive.service.ts
import { google } from 'googleapis';
import path from 'path';
import fs from 'fs';

export class GoogleDriveService {
  private drive;

  constructor() {
    // Load Service Account credentials
    const credentialsPath = path.join(__dirname, '../../credentials/google-drive-sa.json');
    
    if (!fs.existsSync(credentialsPath)) {
      throw new Error('Google Drive credentials not found!');
    }

    const credentials = JSON.parse(fs.readFileSync(credentialsPath, 'utf8'));

    const auth = new google.auth.GoogleAuth({
      credentials,
      scopes: ['https://www.googleapis.com/auth/drive'],
    });

    this.drive = google.drive({ version: 'v3', auth });
  }

  /**
   * Cấp quyền xem file cho một Gmail
   * @param fileId - Google Drive File ID
   * @param userEmail - Gmail của khách hàng
   * @returns Permission ID nếu thành công
   */
  async grantPermission(fileId: string, userEmail: string): Promise<string | null> {
    try {
      console.log(`[Google Drive] Granting permission: ${fileId} → ${userEmail}`);

      const response = await this.drive.permissions.create({
        fileId: fileId,
        requestBody: {
          type: 'user',
          role: 'reader', // Chỉ cho phép XEM, không cho tải
          emailAddress: userEmail,
        },
        fields: 'id',
        sendNotificationEmail: true, // Gửi email thông báo cho user
        emailMessage: 'Bạn đã được cấp quyền truy cập khóa học. Chúc bạn học tốt!',
      });

      console.log(`[Google Drive] Permission granted: ${response.data.id}`);
      return response.data.id || null;

    } catch (error: any) {
      console.error(`[Google Drive] Error granting permission:`, error.message);
      
      // Nếu user đã có quyền rồi → bỏ qua
      if (error.message.includes('already exists')) {
        console.log(`[Google Drive] User already has permission`);
        return 'existing';
      }

      return null;
    }
  }

  /**
   * Cấp quyền cho nhiều file cùng lúc
   */
  async grantMultiplePermissions(fileIds: string[], userEmail: string) {
    const results = [];

    for (const fileId of fileIds) {
      const permissionId = await this.grantPermission(fileId, userEmail);
      results.push({ fileId, permissionId, success: !!permissionId });
    }

    return results;
  }

  /**
   * Thu hồi quyền (nếu cần trong tương lai)
   */
  async revokePermission(fileId: string, permissionId: string) {
    try {
      await this.drive.permissions.delete({
        fileId,
        permissionId,
      });
      console.log(`[Google Drive] Permission revoked: ${permissionId}`);
      return true;
    } catch (error: any) {
      console.error(`[Google Drive] Error revoking permission:`, error.message);
      return false;
    }
  }
}
```

#### 3.3 Cập nhật `payment.service.ts`
Tích hợp Google Drive vào webhook handler:

```typescript
import { GoogleDriveService } from './google-drive.service';

export class PaymentService {
  private driveService: GoogleDriveService;

  constructor() {
    this.driveService = new GoogleDriveService();
  }

  async processWebhookTransaction(transactionData: {...}) {
    // ... code hiện tại ...

    // SAU KHI UPDATE ORDER → Cấp quyền Drive
    
    // 6. Grant Google Drive Permissions
    if (order.courseIds.length > 0 && order.user.email) {
      try {
        // Lấy danh sách Drive File IDs từ courses
        const courses = await prisma.course.findMany({
          where: { id: { in: order.courseIds } },
          select: { id: true, title: true, driveFileId: true }
        });

        const fileIds = courses
          .filter(c => c.driveFileId) // Chỉ lấy course có Drive File
          .map(c => c.driveFileId!);

        if (fileIds.length > 0) {
          console.log(`[Auto Drive] Granting permissions to ${order.user.email}`);
          
          const results = await this.driveService.grantMultiplePermissions(
            fileIds,
            order.user.email
          );

          // Log kết quả
          const succeeded = results.filter(r => r.success).length;
          console.log(`[Auto Drive] ${succeeded}/${fileIds.length} permissions granted`);

          // Lưu vào database (optional)
          await prisma.drivePermissionLog.create({
            data: {
              orderId: order.id,
              userId: order.userId,
              userEmail: order.user.email,
              fileIds: fileIds,
              results: JSON.stringify(results),
              status: succeeded === fileIds.length ? 'SUCCESS' : 'PARTIAL'
            }
          });
        }
      } catch (driveError) {
        console.error('[Auto Drive] Failed to grant permissions:', driveError);
        // QUAN TRỌNG: Vẫn gửi email dù Drive lỗi
      }
    }

    // 7. Send email (như cũ)
    // ...
  }
}
```

---

### BƯỚC 4: Database Migration

#### 4.1 Thêm bảng log Drive permissions
```prisma
// schema.prisma

model DrivePermissionLog {
  id         String   @id @default(cuid())
  orderId    String
  userId     String
  userEmail  String
  fileIds    String[] // Array of Drive File IDs
  results    String   // JSON string of results
  status     String   // SUCCESS, PARTIAL, FAILED
  createdAt  DateTime @default(now())

  order Order @relation(fields: [orderId], references: [id])
  user  User  @relation(fields: [userId], references: [id])

  @@index([orderId])
  @@index([userId])
}

model Course {
  // ... existing fields ...
  driveFileId String? // Google Drive File ID
}
```

#### 4.2 Chạy migration
```bash
npx prisma migrate dev --name add_drive_integration
npx prisma generate
```

---

### BƯỚC 5: Testing & Deployment

#### 5.1 Test Local
1. **Test cấp quyền thủ công**:
   ```typescript
   // server/src/scripts/test-drive.ts
   import { GoogleDriveService } from '../services/google-drive.service';

   const testDrive = async () => {
     const driveService = new GoogleDriveService();
     
     const result = await driveService.grantPermission(
       '1AegKsQ19L7Ake91wS0l4MJjOtAnnbwGAJhUx-6ldJD8', // File ID test
       'khachhang@gmail.com' // Email test
     );

     console.log('Result:', result);
   };

   testDrive();
   ```

2. **Chạy test**:
   ```bash
   npx ts-node src/scripts/test-drive.ts
   ```

#### 5.2 Test với Webhook giả
1. Tạo file test webhook:
   ```bash
   curl -X POST http://localhost:5000/api/payment/webhook \
     -H "Content-Type: application/json" \
     -d '{
       "amount": 39000,
       "description": "Thanh toan KH_TEST123",
       "transaction_id": "MB123456"
     }'
   ```

2. Kiểm tra:
   - ✅ Gmail nhận được email từ Google Drive
   - ✅ Có thể truy cập file trên Drive
   - ✅ Database có log

#### 5.3 Deploy lên Production
1. **Upload credentials lên server**:
   - Render: Settings → Environment → Add Secret File
   - Upload `google-drive-sa.json`

2. **Cập nhật env variables**:
   ```
   GOOGLE_DRIVE_CREDENTIALS_PATH=/etc/secrets/google-drive-sa.json
   ```

3. **Deploy code**:
   ```bash
   git add .
   git commit -m "feat: Auto Google Drive permissions"
   git push origin main
   ```

---

## 🔒 Bảo mật & Xử lý lỗi

### 1. **Xử lý khi Gmail sai/không tồn tại**
```typescript
// Validate email trước khi cấp quyền
if (!isValidEmail(order.user.email)) {
  console.error('[Drive] Invalid email:', order.user.email);
  // Gửi thông báo cho admin
  await notifyAdmin({
    type: 'INVALID_EMAIL',
    orderId: order.id,
    email: order.user.email
  });
  return;
}
```

### 2. **Retry mechanism**
```typescript
async grantPermissionWithRetry(fileId: string, email: string, maxRetries = 3) {
  for (let i = 0; i < maxRetries; i++) {
    const result = await this.grantPermission(fileId, email);
    if (result) return result;
    
    console.log(`[Drive] Retry ${i + 1}/${maxRetries}`);
    await new Promise(resolve => setTimeout(resolve, 2000)); // Wait 2s
  }
  
  throw new Error('Failed after max retries');
}
```

### 3. **Rate Limit Protection**
- Google Drive API có giới hạn: **10,000 requests/100 seconds**
- Implement queue nếu cần:
  ```typescript
  import { Queue } from 'bull';
  
  const driveQueue = new Queue('drive-permissions');
  
  // Add to queue instead of direct call
  await driveQueue.add({ fileId, email });
  ```

---

## 📊 Monitoring & Logging

### Dashboard Admin
Tạo trang admin để theo dõi:
- Số lượng quyền đã cấp hôm nay
- Tỷ lệ thành công/thất bại
- Danh sách lỗi cần xử lý

```typescript
// API endpoint
app.get('/api/admin/drive-stats', async (req, res) => {
  const stats = await prisma.drivePermissionLog.groupBy({
    by: ['status'],
    _count: true,
    where: {
      createdAt: {
        gte: new Date(Date.now() - 24 * 60 * 60 * 1000) // Last 24h
      }
    }
  });
  
  res.json(stats);
});
```

---

## ✅ Checklist Hoàn Thành

- [ ] Tạo Google Cloud Project + Enable Drive API
- [ ] Tạo Service Account + Download JSON credentials
- [ ] Share folder Google Drive với Service Account
- [ ] Upload file `google-drive-sa.json` vào server
- [ ] Cài đặt `googleapis` package
- [ ] Tạo `google-drive.service.ts`
- [ ] Cập nhật `payment.service.ts`
- [ ] Thêm `driveFileId` vào Course model
- [ ] Tạo bảng `DrivePermissionLog`
- [ ] Chạy migration database
- [ ] Map tất cả courses với Drive File IDs
- [ ] Test local với file thật
- [ ] Test webhook với đơn hàng giả
- [ ] Deploy lên production
- [ ] Test end-to-end với thanh toán thật
- [ ] Setup monitoring dashboard

---

## 🚨 Xử lý tình huống khẩn cấp

### Khi Drive API bị lỗi
```typescript
// Fallback: Vẫn gửi email với link public
if (!driveSuccess) {
  await sendEmailWithPublicLinks(order.user.email, courses);
  await notifyAdmin({ type: 'DRIVE_API_ERROR', orderId: order.id });
}
```

### Khi khách hàng nhập sai Gmail
1. **Không** cấp quyền ngay
2. Gửi email xác nhận đến Gmail đã nhập
3. Khách hàng click link xác nhận → Mới cấp quyền
4. Tạo page `/verify-email?token=xxx`

---

## 🎓 Flow hoàn chỉnh

```mermaid
graph TD
  A[Khách hàng thanh toán] --> B[Casso/SePay gửi webhook]
  B --> C{Payment valid?}
  C -->|No| D[Log lỗi + Notify admin]
  C -->|Yes| E[Update Order status = SUCCESS]
  E --> F[Lấy danh sách driveFileId]
  F --> G{Có fileIds?}
  G -->|No| H[Gửi email với link thường]
  G -->|Yes| I[Google Drive Service]
  I --> J[Grant permissions cho Gmail]
  J --> K{Success?}
  K -->|Yes| L[Log success + Email thông báo]
  K -->|No| M[Retry 3 lần]
  M --> N{Retry OK?}
  N -->|Yes| L
  N -->|No| O[Log failed + Notify admin + Fallback email]
```

---

## 💡 Lưu ý quan trọng

1. **Không bao giờ** commit file credentials lên GitHub
2. **Luôn luôn** có fallback khi Drive API lỗi
3. **Validate email** trước khi cấp quyền
4. **Log tất cả** để debug
5. **Notify admin** khi có lỗi nghiêm trọng
6. **Test kỹ** trên localhost trước khi deploy

---

## 📞 Support

Nếu gặp lỗi, check theo thứ tự:
1. Credentials file có đúng path không?
2. Service Account có quyền trên folder Drive không?
3. Email khách hàng có hợp lệ không?
4. API quota còn đủ không? (Check Google Cloud Console)
5. Database migration đã chạy chưa?
