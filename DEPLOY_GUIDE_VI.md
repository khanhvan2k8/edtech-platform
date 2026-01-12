# Hướng Dẫn Đưa Website Lên Mạng

Có 2 cách để người khác truy cập vào website của bạn:

## CÁCH 1: Chia Sẻ Nhanh (Dùng Cloudflare Tunnel)
*Dành cho việc test nhanh, demo cho bạn bè xem ngay lập tức. Link sẽ mất khi bạn tắt máy.*

**Bước 1: Bật Website (Nếu chưa bật)**
1. Mở VS Code.
2. Mở Terminal (`Ctrl + Shift + ` `).
3. Chạy lệnh:
   ```powershell
   npm run dev:all
   ```
4. Đợi vài giây đến khi thấy Website chạy ổn định ở `localhost:3000`.

**Bước 2: Bật Kết Nối Ra Ngoài**
1. Vẫn trong VS Code, mở thêm một Terminal mới (Bấm dấu `+` ở góc phải khung Terminal).
2. Chạy file script có sẵn:
   ```powershell
   ./start-free-tunnel.ps1
   ```
3. Nhìn vào màn hình, bạn sẽ thấy một đường link dạng:
   `https://[tên-ngẫu-nhiên].trycloudflare.com`
   *(Ví dụ: https://happy-flower-123.trycloudflare.com)*

👉 **Copy link đó gửi cho mọi người.** Họ có thể vào xem web của bạn ngay lập tức!

---

## CÁCH 2: Đưa Lên Mạng Vĩnh Viễn (Deployment)
*Dành cho việc chạy website ổn định 24/7, không cần bật máy tính cá nhân.*

Để website hoạt động 24/7, bạn cần làm theo 3 bước chính sau:

### Bước 1: Chuẩn bị Cơ Sở Dữ Liệu (Database)
Vì Web Online không thể lưu dữ liệu vào file trên máy tính của bạn (SQLite), nên chúng ta cần một Database trên mây. **Supabase** là lựa chọn miễn phí tốt nhất.

1. Truy cập [https://supabase.com/](https://supabase.com/) và đăng ký tài khoản.
2. Tạo một **New Project**.
3. Đặt password cho database (hãy nhớ kỹ password này).
4. Sau khi tạo xong, vào mục **Project Settings -> Database** -> phần **Connection String**.
5. Copy chuỗi kết nối (dạng `postgres://postgres.[...]:[password]@aws-0-ap-southeast-1.pooler.supabase.com:6543/postgres`).
6. Dán chuỗi đó vào file `.env` trong thư mục `server`, sửa dòng `DATABASE_URL=...`.

### Bước 2: Đẩy Code Lên GitHub
Vercel và Render sẽ lấy code từ GitHub của bạn để chạy.

1. Tạo tài khoản [GitHub](https://github.com/) (nếu chưa có).
2. Tạo một **New Repository** (đặt tên là `edtech-platform`, để chế độ Public hoặc Private đều được).
3. Quay lại VS Code này, mở terminal và chạy các lệnh sau (thay `[LINK_REPO_CUA_BAN]` bằng link bạn vừa tạo):
   ```bash
   git add .
   git commcd edtech-platform
it -m "Initial commit for deployment"
   git branch -M main
   git remote add origin [LINK_REPO_CUA_BAN]
   git push -u origin main
   ```

### Bước 3: Triển Khai (Deploy)

#### A. Backend (Phần xử lý trung tâm) - Dùng Render.com
1. Truy cập [https://render.com/](https://render.com/) -> Login bằng GitHub.
2. Chọn **New +** -> **Web Service**.
3. Chọn repo `edtech-platform` bạn vừa up lên.
4. Điền thông tin:
   - **Name**: `edtech-backend` (hoặc tùy ý)
   - **Root Directory**: `server`
   - **Build Command**: `npm install && npx prisma generate && npm run build`
   - **Start Command**: `npm start`
   - **Environment Variables** (Add các biến từ file `server/.env` vào đây):
     - `DATABASE_URL`: (Paste link Supabase ở Bước 1)
     - `JWT_SECRET`: (Tự nghĩ ra một chuỗi bí mật)
     - `GEMINI_API_KEY`: (Key AI của bạn)
5. Bấm **Create Web Service**. Đợi khoảng 5 phút, bạn sẽ có một link dạng `https://edtech-backend.onrender.com`. COPY LINK NÀY.

#### B. Frontend (Giao diện người dùng) - Dùng Vercel.com
1. Truy cập [https://vercel.com/](https://vercel.com/) -> Login bằng GitHub.
2. Chọn **Add New...** -> **Project**.
3. Import repo `edtech-platform`.
4. Cấu hình:
   - **Root Directory**: Chọn lệnh **Edit** và chọn folder `client`.
   - **Environment Variables**:
     - `NEXT_PUBLIC_API_URL`: Dán link Backend bạn vừa copy ở trên (thêm `/api` vào cuối, ví dụ: `https://edtech-backend.onrender.com/api`).
5. Bấm **Deploy**.

---
🎉 **XONG!** Bây giờ bạn sẽ có một đường link Vercel (ví dụ: `edtech-platform.vercel.app`) để gửi cho mọi người. Nó sẽ chạy vĩnh viễn!
