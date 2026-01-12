# Script tự động khởi động development servers
# Auto-start development servers script

Write-Host "🚀 Starting EdTech Platform Development Environment..." -ForegroundColor Cyan
Write-Host ""

# Kiểm tra xem đã cài đặt dependencies chưa
if (-not (Test-Path ".\node_modules\concurrently")) {
    Write-Host "📦 Installing dependencies..." -ForegroundColor Yellow
    npm install
    Write-Host ""
}

# Khởi động cả server và client
Write-Host "🔧 Starting Server and Client..." -ForegroundColor Green
Write-Host "   - Server: http://localhost:5000" -ForegroundColor Gray
Write-Host "   - Client: http://localhost:3000" -ForegroundColor Gray
Write-Host ""
Write-Host "Press Ctrl+C to stop all servers" -ForegroundColor Yellow
Write-Host ""

npm run dev:all
