@echo off
color 0A
echo ========================================================
echo       EDUZONE AUTO-DEPLOYMENT SCRIPT
echo ========================================================

:: 1. Check Status
echo [1/4] Checking Git Status...
git status -s

:: 2. Add Files
echo.
echo [2/4] Adding all changes...
git add .

:: 3. Commit
echo.
echo [3/4] Committing changes...
set /p msg="Enter commit message (Press Enter for 'Auto Update'): "
if "%msg%"=="" set msg=Auto Update - %date% %time%
git commit -m "%msg%"

:: 4. Push
echo.
echo [4/4] Pushing to GitHub (Main Branch)...
git push origin main

echo.
echo ========================================================
echo  SUCCESS! Code pushed to GitHub.
echo  - Frontend: Vercel will auto-build.
echo  - Backend: Render will auto-build.
echo ========================================================
pause
