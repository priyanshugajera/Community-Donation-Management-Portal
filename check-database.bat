@echo off
setlocal
title Community Donation Portal - MongoDB Check
cd /d "%~dp0"
if not exist "server\.env" (
  copy "server\.env.example" "server\.env" >nul
  echo Created server\.env from the example file.
  echo Confirm MONGODB_URI in server\.env before continuing.
  echo.
)
echo Checking MongoDB connection using server\.env...
echo.
call npm.cmd run check:db --prefix server
echo.
pause
