$ErrorActionPreference = "Stop"

Write-Host ">>> Checking Cloudflared Installation..." -ForegroundColor Cyan
if (!(Get-Command cloudflared -ErrorAction SilentlyContinue)) {
    Write-Host "Cloudflared not found in PATH. Please ensure it installed successfully." -ForegroundColor Red
    # Try adding common path manually just in case
    $env:Path += ";C:\Program Files\cloudflared"
    if (!(Get-Command cloudflared -ErrorAction SilentlyContinue)) {
        Write-Host "Still not found. Please restart terminal."
        exit
    }
}

Write-Host ">>> Step 1: Login to Cloudflare" -ForegroundColor Cyan
Write-Host "A browser window will open. Select your domain to authorize." -ForegroundColor Yellow
cloudflared tunnel login

Write-Host ">>> Step 2: Creating Tunnel" -ForegroundColor Cyan
$tunnelName = Read-Host "Enter a name for your tunnel (e.g., edtech-tunnel)"
if ([string]::IsNullOrWhiteSpace($tunnelName)) { $tunnelName = "edtech-tunnel" }

cloudflared tunnel create $tunnelName

Write-Host ">>> Step 3: Configuring Tunnel" -ForegroundColor Cyan
$domain = Read-Host "Enter your domain name (e.g., myedtech.com)"

$configContent = @"
tunnel: $tunnelName
credentials-file: $env:USERPROFILE\.cloudflared\*.json
ingress:
  - hostname: $domain
    service: http://localhost:3000
  - hostname: api.$domain
    service: http://localhost:5000
  - service: http_status:404
"@

$configContent | Out-File "config.yml" -Encoding UTF8

Write-Host ">>> Step 4: Routing DNS" -ForegroundColor Cyan
cloudflared tunnel route dns $tunnelName $domain
cloudflared tunnel route dns $tunnelName "api.$domain"

Write-Host ">>> Step 5: Starting Tunnel" -ForegroundColor Cyan
cloudflared tunnel run $tunnelName
