@echo off
echo ==========================================
echo   RESTART BACKEND WITH ARDUINO
echo ==========================================
echo.

echo 🛑 Step 1: Stopping current backend...
taskkill /f /im "node.exe" 2>nul
echo ✅ Backend stopped

echo.
echo 🔧 Step 2: Closing Arduino IDE to free COM6...
taskkill /f /im "Arduino IDE.exe" 2>nul
taskkill /f /im "arduino.exe" 2>nul
echo ✅ Arduino IDE closed

echo.
echo ⏳ Step 3: Waiting for port to be available...
timeout /t 3 /nobreak >nul

echo.
echo 🚀 Step 4: Starting backend with Arduino connection...
cd Backend
echo Starting TraceID backend server...
echo Backend will connect to Arduino on COM6...
echo.
node server.js

pause