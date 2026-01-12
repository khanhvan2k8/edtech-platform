$ErrorActionPreference = "SilentlyContinue"

Write-Host ">>> STARTING EDTECH PLATFORM (ALL-IN-ONE)" -ForegroundColor Cyan
Write-Host "1. Starting Backend Server (Port 5000)..." -ForegroundColor Yellow
Start-Process -FilePath "npm.cmd" -ArgumentList "run dev" -WorkingDirectory "c:\web\edtech-platform\server" -WindowStyle Minimized

Write-Host "2. Starting Frontend Client (Port 3000)..." -ForegroundColor Yellow
Start-Process -FilePath "npm.cmd" -ArgumentList "run dev" -WorkingDirectory "c:\web\edtech-platform\client" -WindowStyle Minimized

Write-Host "   Waiting 10 seconds for services to boot..." -ForegroundColor Gray
Start-Sleep -Seconds 10

Write-Host "3. Creating Cloudflare Tunnel (Online Link)..." -ForegroundColor Green
Write-Host "   NOTE: This window must stay open!" -ForegroundColor Red
Write-Host "   Your PUBLIC URL will appear below (look for https://....trycloudflare.com)" -ForegroundColor White

# Run cloudflared and show output reliably
.\cloudflared.exe tunnel --url http://localhost:3000
