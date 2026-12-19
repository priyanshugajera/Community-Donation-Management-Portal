@echo off
setlocal
title Community Donation Portal - Dependency Setup
color 0B
cd /d "%~dp0"

echo ==================================================
echo   COMMUNITY DONATION PORTAL - DEPENDENCY SETUP
echo ==================================================
echo.

where node >nul 2>nul
if errorlevel 1 (
  echo [ERROR] Node.js is not installed or is not available in PATH.
  echo Install Node.js LTS, reopen this window, and run install.bat again.
  echo.
  pause
  exit /b 1
)

where npm.cmd >nul 2>nul
if errorlevel 1 (
  echo [ERROR] npm.cmd was not found. Repair or reinstall Node.js.
  echo.
  pause
  exit /b 1
)

echo Node.js version:
node --version
echo npm version:
call npm.cmd --version
echo.
echo npm proxy currently configured:
call npm.cmd config get proxy
call npm.cmd config get https-proxy
echo.
echo npm will use the proxy settings already configured on this computer.
echo To set the proxy manually, run these commands in a separate terminal:
echo   npm.cmd config set proxy http://192.168.10.253:808
echo   npm.cmd config set https-proxy http://192.168.10.253:808
echo.

echo ==================================================
echo [1/2] Installing backend packages in server folder
echo ==================================================
call npm.cmd install --prefix server --no-audit --no-fund --fetch-retries=3 --fetch-retry-mintimeout=10000 --fetch-retry-maxtimeout=60000 --fetch-timeout=120000
if errorlevel 1 (
  echo.
  echo [ERROR] Backend package installation failed.
  echo Check the npm error above. ENOTFOUND usually indicates a DNS or proxy issue.
  echo Fix the network/proxy connection and run install.bat again.
  echo.
  pause
  exit /b 1
)

echo.
echo ==================================================
echo [2/2] Installing frontend packages in client folder
echo ==================================================
call npm.cmd install --prefix client --no-audit --no-fund --fetch-retries=3 --fetch-retry-mintimeout=10000 --fetch-retry-maxtimeout=60000 --fetch-timeout=120000
if errorlevel 1 (
  echo.
  echo [ERROR] Frontend package installation failed.
  echo Check the npm error above. ENOTFOUND usually indicates a DNS or proxy issue.
  echo Fix the network/proxy connection and run install.bat again.
  echo.
  pause
  exit /b 1
)

if not exist "server\.env" (
  copy "server\.env.example" "server\.env" >nul
  echo Created server\.env. Edit MONGODB_URI before running the application.
)

echo.
echo ==================================================
echo   INSTALLATION COMPLETED SUCCESSFULLY
echo ==================================================
echo Start the app with start.bat or run npm run dev.
echo Frontend: http://localhost:5173
echo Backend:  http://localhost:5000/api/health
echo.
pause
exit /b 0
