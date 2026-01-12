# ============================================
# QUICK UPDATE - Phiên bản siêu nhanh
# Không hỏi gì, cập nhật luôn!
# ============================================

Write-Host "⚡ QUICK UPDATE..." -ForegroundColor Yellow

git add .
git commit -m "Quick update: $(Get-Date -Format 'yyyy-MM-dd HH:mm')"
git push

if ($LASTEXITCODE -eq 0) {
    Write-Host "✅ Đã cập nhật! Web sẽ deploy trong vài phút." -ForegroundColor Green
} else {
    Write-Host "❌ Có lỗi xảy ra!" -ForegroundColor Red
}

pause
