@echo off
setlocal EnableExtensions
title Community Donation Portal
cd /d "%~dp0"

where node >nul 2>nul
if errorlevel 1 (
  echo Node.js is not installed or not available in PATH.
  echo Install Node.js LTS, then reopen this window.
  pause
  exit /b 1
)

if not exist "server\node_modules\express\package.json" (
  echo Backend dependencies are missing. Starting automatic installation...
  call "%~dp0install.bat"
  if errorlevel 1 (
    echo.
    echo Dependency installation did not finish. Fix npm internet/proxy access and retry.
    pause
    exit /b 1
  )
)

if not exist "client\node_modules\vite\package.json" (
  echo Frontend dependencies are missing. Starting automatic installation...
  call "%~dp0install.bat"
  if errorlevel 1 (
    echo.
    echo Dependency installation did not finish. Fix npm internet/proxy access and retry.
    pause
    exit /b 1
  )
)

if not exist "server\.env" (
  copy "server\.env.example" "server\.env" >nul
  echo Created server\.env. Set MONGODB_URI if needed.
)

echo Starting the API and frontend...
echo.
echo Frontend: http://localhost:5173
echo Backend:  http://localhost:5000/api/health
echo.
node dev.js
echo.
echo Application stopped.
pause
