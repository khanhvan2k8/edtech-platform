# Script tự động deploy Google Drive integration
# Chạy script này sau khi đã có credentials file

Write-Host "🚀 GOOGLE DRIVE AUTO-DEPLOYMENT" -ForegroundColor Cyan
Write-Host "================================" -ForegroundColor Cyan
Write-Host ""

$ErrorActionPreference = "Stop"

# 0. Check prerequisites
Write-Host "0️⃣  Kiểm tra prerequisites..." -ForegroundColor Yellow

# Check credentials file
if (-not (Test-Path "server\credentials\google-drive-sa.json")) {
    Write-Host "❌ Không tìm thấy file: server\credentials\google-drive-sa.json" -ForegroundColor Red
    Write-Host ""
    Write-Host "📝 BẠN CẦN LÀM:" -ForegroundColor Yellow
    Write-Host "1. Tạo Service Account trên Google Cloud" -ForegroundColor White
    Write-Host "2. Download JSON credentials" -ForegroundColor White
    Write-Host "3. Copy vào: server\credentials\google-drive-sa.json" -ForegroundColor White
    Write-Host ""
    exit 1
}

Write-Host "   ✓ Credentials file OK" -ForegroundColor Green

# Check .env
if (-not (Test-Path "server\.env")) {
    Write-Host "❌ Không tìm thấy file: server\.env" -ForegroundColor Red
    exit 1
}

Write-Host "   ✓ .env file OK" -ForegroundColor Green
Write-Host ""

# 1. Prisma generate
Write-Host "1️⃣  Generate Prisma Client..." -ForegroundColor Yellow
Set-Location server
npm run build 2>$null
npx prisma generate
Write-Host "   ✓ Prisma Client generated" -ForegroundColor Green
Write-Host ""

# 2. Apply database migration
Write-Host "2️⃣  Apply database migration..." -ForegroundColor Yellow
npx ts-node scripts/auto-update-database.ts
if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Migration failed!" -ForegroundColor Red
    Set-Location ..
    exit 1
}
Write-Host ""

# 3. List courses
Write-Host "3️⃣  List current courses..." -ForegroundColor Yellow
npx ts-node scripts/list-courses.ts
Write-Host ""

# 4. Test Drive service
Write-Host "4️⃣  Test Google Drive service..." -ForegroundColor Yellow
$testResult = npx ts-node src/scripts/test-drive.ts 2>&1
if ($testResult -match "Ready") {
    Write-Host "   ✓ Drive service initialized" -ForegroundColor Green
} else {
    Write-Host "   ⚠️  Drive service not ready (sẽ ready sau khi có credentials)" -ForegroundColor Yellow
}
Write-Host ""

Set-Location ..

# 5. Git status
Write-Host "5️⃣  Kiểm tra Git status..." -ForegroundColor Yellow
git status --short
Write-Host ""

# Summary
Write-Host "✅ AUTO-DEPLOYMENT COMPLETED!" -ForegroundColor Green
Write-Host ""
Write-Host "📝 TIẾP THEO BẠN CẦN LÀM:" -ForegroundColor Cyan
Write-Host ""
Write-Host "1️⃣  Map Drive File IDs:" -ForegroundColor Yellow
Write-Host "   - Mở: server\scripts\courses-list.json" -ForegroundColor White
Write-Host "   - Lấy File IDs từ Google Drive" -ForegroundColor White
Write-Host "   - Edit: server\scripts\map-drive-file-ids.ts" -ForegroundColor White
Write-Host "   - Chạy: cd server && npx ts-node scripts/map-drive-file-ids.ts" -ForegroundColor White
Write-Host ""
Write-Host "2️⃣  Test local:" -ForegroundColor Yellow
Write-Host "   - Edit test email trong: server\src\scripts\test-drive.ts" -ForegroundColor White
Write-Host "   - Chạy: cd server && npx ts-node src/scripts/test-drive.ts" -ForegroundColor White
Write-Host ""
Write-Host "3️⃣  Commit & Push:" -ForegroundColor Yellow
Write-Host "   - git add ." -ForegroundColor White
Write-Host "   - git commit -m 'feat: Google Drive integration'" -ForegroundColor White
Write-Host "   - git push" -ForegroundColor White
Write-Host ""
Write-Host "4️⃣  Deploy Render:" -ForegroundColor Yellow
Write-Host "   - Upload credentials lên Render Secret Files" -ForegroundColor White
Write-Host "   - Path: /etc/secrets/google-drive-sa.json" -ForegroundColor White
Write-Host ""
