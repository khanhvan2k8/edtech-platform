$ErrorActionPreference = "Stop"

Write-Host ">>> STARTING PUBLIC ACCESS (Cloudflare Tunnel) <<<" -ForegroundColor Cyan
Write-Host "---------------------------------------------------" -ForegroundColor Gray

# 1. Check for cloudflared.exe in current folder
$ExePath = ".\cloudflared.exe"
if (!(Test-Path $ExePath)) {
    Write-Host "Error: cloudflared.exe not found in current directory!" -ForegroundColor Red
    Write-Host "Please ensure you have downloaded it to main folder."
    exit 1
}

# 2. Check if App is running
$Port3000Open = (Get-NetTCPConnection -LocalPort 3000 -ErrorAction SilentlyContinue)
if (!$Port3000Open) {
    Write-Host "WARNING: It seems your App (Port 3000) is NOT running yet." -ForegroundColor Yellow
    Write-Host "Please open a NEW terminal and run 'npm run dev:all' first!" -ForegroundColor Yellow
    Write-Host "Waiting 5 seconds..."
    Start-Sleep -Seconds 5
} else {
    Write-Host "Success: Detected App running on Port 3000." -ForegroundColor Green
}

# 3. Start Tunnel
Write-Host ">>> Creating Temporary Public URL..." -ForegroundColor Green
Write-Host "You will see a link below like: https://[random-name].trycloudflare.com" -ForegroundColor White
Write-Host "SEND THAT LINK to anyone you want to share with." -ForegroundColor Magenta
Write-Host ""

& $ExePath tunnel --url http://localhost:3000
