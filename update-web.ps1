# ============================================
# Script Tự Động Cập Nhật Web (Update & Deploy)
# ============================================

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "   AUTO UPDATE & DEPLOY EDUZONE WEB    " -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Bước 1: Kiểm tra Git
Write-Host "[1/5] Kiểm tra Git..." -ForegroundColor Yellow
if (-not (Get-Command git -ErrorAction SilentlyContinue)) {
    Write-Host "❌ LỖI: Git chưa được cài đặt!" -ForegroundColor Red
    Write-Host "Vui lòng cài Git tại: https://git-scm.com/download/win" -ForegroundColor Red
    pause
    exit 1
}
Write-Host "✅ Git đã sẵn sàng" -ForegroundColor Green
Write-Host ""

# Bước 2: Kiểm tra thay đổi
Write-Host "[2/5] Kiểm tra các thay đổi..." -ForegroundColor Yellow
$status = git status --porcelain
if (-not $status) {
    Write-Host "⚠️  Không có thay đổi nào để cập nhật!" -ForegroundColor Yellow
    Write-Host "Web đã ở phiên bản mới nhất." -ForegroundColor Green
    pause
    exit 0
}

Write-Host "📝 Các file đã thay đổi:" -ForegroundColor Cyan
git status --short
Write-Host ""

# Bước 3: Nhập mô tả thay đổi
Write-Host "[3/5] Mô tả thay đổi này..." -ForegroundColor Yellow
Write-Host "Ví dụ: 'Thêm khóa học mới', 'Sửa lỗi đăng nhập', 'Cải thiện giao diện'" -ForegroundColor Gray
Write-Host "Bỏ trống = 'Update website'" -ForegroundColor DarkGray
Write-Host ""
$message = Read-Host "Nhập mô tả"
if ([string]::IsNullOrWhiteSpace($message)) {
    $message = "Update website"
}
Write-Host ""

# Bước 4: Xác nhận
Write-Host "[4/5] Xác nhận cập nhật..." -ForegroundColor Yellow
Write-Host "Commit message: '$message'" -ForegroundColor Cyan
$confirm = Read-Host "Tiếp tục? (Y/n)"
if ($confirm -eq 'n' -or $confirm -eq 'N') {
    Write-Host "❌ Đã hủy cập nhật" -ForegroundColor Red
    pause
    exit 0
}
Write-Host ""

# Bước 5: Thực hiện update
Write-Host "[5/5] Đang cập nhật web..." -ForegroundColor Yellow

# Add all changes
Write-Host "  → git add..." -ForegroundColor Gray
git add .
if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Lỗi khi add files" -ForegroundColor Red
    pause
    exit 1
}

# Commit
Write-Host "  → git commit..." -ForegroundColor Gray
git commit -m $message
if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Lỗi khi commit" -ForegroundColor Red
    pause
    exit 1
}

# Push
Write-Host "  → git push..." -ForegroundColor Gray
git push
if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Lỗi khi push. Có thể bạn chưa setup remote?" -ForegroundColor Red
    Write-Host "Chạy lệnh sau để setup:" -ForegroundColor Yellow
    Write-Host "git remote add origin [LINK_GITHUB_REPO]" -ForegroundColor Cyan
    pause
    exit 1
}

Write-Host ""
Write-Host "========================================" -ForegroundColor Green
Write-Host "   ✅ CẬP NHẬT THÀNH CÔNG!            " -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Green
Write-Host ""
Write-Host "Web sẽ tự động deploy trong:" -ForegroundColor Cyan
Write-Host "  • Vercel (Frontend): ~2 phút" -ForegroundColor Yellow
Write-Host "  • Render (Backend):  ~5 phút" -ForegroundColor Yellow
Write-Host ""
Write-Host "Kiểm tra deployment:" -ForegroundColor Cyan
Write-Host "  • Vercel: https://vercel.com/dashboard" -ForegroundColor Blue
Write-Host "  • Render: https://dashboard.render.com" -ForegroundColor Blue
Write-Host ""
pause
