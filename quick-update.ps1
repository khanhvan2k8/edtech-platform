# ============================================
# QUICK UPDATE - Phien ban sieu nhanh
# Khong hoi gi, cap nhat luon!
# ============================================

Write-Host "[FAST] QUICK UPDATE..." -ForegroundColor Yellow

git add .
git commit -m "Quick update: $(Get-Date -Format 'yyyy-MM-dd HH:mm')"
git push

if ($LASTEXITCODE -eq 0) {
    Write-Host "[OK] Da cap nhat! Web se deploy trong vai phut." -ForegroundColor Green
}
else {
    Write-Host "[ERROR] Co loi xay ra!" -ForegroundColor Red
}

pause
