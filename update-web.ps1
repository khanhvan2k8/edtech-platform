# ============================================
# Script Tu Dong Cap Nhat Web (Update & Deploy)
# ============================================

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "   AUTO UPDATE & DEPLOY EDUZONE WEB    " -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Buoc 1: Kiem tra Git
Write-Host "[1/5] Kiem tra Git..." -ForegroundColor Yellow
if (-not (Get-Command git -ErrorAction SilentlyContinue)) {
    Write-Host "[ERROR] LOI: Git chua duoc cai dat!" -ForegroundColor Red
    Write-Host "Vui long cai Git tai: https://git-scm.com/download/win" -ForegroundColor Red
    pause
    exit 1
}
Write-Host "[OK] Git da san sang" -ForegroundColor Green
Write-Host ""

# Buoc 2: Kiem tra thay doi
Write-Host "[2/5] Kiem tra cac thay doi..." -ForegroundColor Yellow
$status = git status --porcelain
if (-not $status) {
    Write-Host "[WARN]  Khong co thay doi nao de cap nhat!" -ForegroundColor Yellow
    Write-Host "Web da o phien ban moi nhat." -ForegroundColor Green
    pause
    exit 0
}

Write-Host "[INFO] Cac file da thay doi:" -ForegroundColor Cyan
git status --short
Write-Host ""

# Buoc 3: Nhap mo ta thay doi
Write-Host "[3/5] Mo ta thay doi nay..." -ForegroundColor Yellow
Write-Host "Vi du: 'Them khoa hoc moi', 'Sua loi dang nhap', 'Cai thien giao dien'" -ForegroundColor Gray
Write-Host "Bo trong = 'Update website'" -ForegroundColor DarkGray
Write-Host ""
$message = Read-Host "Nhap mo ta"
if ([string]::IsNullOrWhiteSpace($message)) {
    $message = "Update website"
}
Write-Host ""

# Buoc 4: Xac nhan
Write-Host "[4/5] Xac nhan cap nhat..." -ForegroundColor Yellow
Write-Host "Commit message: '$message'" -ForegroundColor Cyan
$confirm = Read-Host "Tiep tuc? (Y/n)"
if ($confirm -eq 'n' -or $confirm -eq 'N') {
    Write-Host "[X] Da huy cap nhat" -ForegroundColor Red
    pause
    exit 0
}
Write-Host ""

# Buoc 5: Thuc hien update
Write-Host "[5/5] Dang cap nhat web..." -ForegroundColor Yellow

# Add all changes
Write-Host "  -> git add..." -ForegroundColor Gray
git add .
if ($LASTEXITCODE -ne 0) {
    Write-Host "[ERROR] Loi khi add files" -ForegroundColor Red
    pause
    exit 1
}

# Commit
Write-Host "  -> git commit..." -ForegroundColor Gray
git commit -m $message
if ($LASTEXITCODE -ne 0) {
    Write-Host "[ERROR] Loi khi commit" -ForegroundColor Red
    pause
    exit 1
}

# Push
Write-Host "  -> git push..." -ForegroundColor Gray
git push
if ($LASTEXITCODE -ne 0) {
    Write-Host "[ERROR] Loi khi push. Co the ban chua setup remote?" -ForegroundColor Red
    Write-Host "Chay lenh sau de setup:" -ForegroundColor Yellow
    Write-Host "git remote add origin [LINK_GITHUB_REPO]" -ForegroundColor Cyan
    pause
    exit 1
}

Write-Host ""
Write-Host "========================================" -ForegroundColor Green
Write-Host "   THANH CONG! Cap nhat hoan tat!       " -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Green
Write-Host ""
Write-Host "Web se tu dong deploy trong:" -ForegroundColor Cyan
Write-Host "  * Vercel (Frontend): ~2 phut" -ForegroundColor Yellow
Write-Host "  * Render (Backend):  ~5 phut" -ForegroundColor Yellow
Write-Host ""
Write-Host "Kiem tra deployment:" -ForegroundColor Cyan
Write-Host "  * Vercel: https://vercel.com/dashboard" -ForegroundColor Blue
Write-Host "  * Render: https://dashboard.render.com" -ForegroundColor Blue
Write-Host ""
pause
