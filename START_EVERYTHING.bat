@echo off
title BioLink - Complete System Startup
color 0B

echo ╔════════════════════════════════════════════════════╗
echo ║         BioLink Biometric System Startup          ║
echo ╚════════════════════════════════════════════════════╝
echo.

echo [1/3] Starting MongoDB...
echo.
start "MongoDB" cmd /k "mongod --dbpath C:\data\db"
timeout /t 3 /nobreak >nul

echo [2/3] Starting Backend Server (with Arduino Bridge)...
echo.
cd Backend
start "Backend + Arduino" cmd /k "node server.js"
cd ..
timeout /t 3 /nobreak >nul

echo [3/3] Starting Frontend...
echo.
cd Frontend
start "Frontend" cmd /k "npm run dev"
cd ..

echo.
echo ╔════════════════════════════════════════════════════╗
echo ║              All Services Started!                 ║
echo ╚════════════════════════════════════════════════════╝
echo.
echo ✅ MongoDB running
echo ✅ Backend + Arduino Bridge running on http://localhost:5000
echo ✅ Frontend running on http://localhost:5174
echo.
echo 📱 Network Access: http://10.211.228.97:5000
echo.
echo ⚠️  Keep all windows open while using the app!
echo.
echo Press any key to open the app in browser...
pause >nul

start http://localhost:5174

echo.
echo System is running! Close this window when done.
pause
