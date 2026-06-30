@echo off
echo ==========================================
echo   UPLOADING FINGERPRINT TEST SKETCH
echo ==========================================
echo.

echo 🔧 Closing any programs using COM6...
taskkill /f /im "Arduino IDE.exe" 2>nul
taskkill /f /im "arduino.exe" 2>nul
taskkill /f /im "node.exe" 2>nul
timeout /t 2 /nobreak >nul

echo 📁 Opening Arduino sketch...
start "" "Backend\arduino\fingerprint_test_FIXED.ino"

echo.
echo ⚠️  MANUAL STEPS REQUIRED:
echo ==========================================
echo 1. In Arduino IDE, select:
echo    - Board: Arduino Uno
echo    - Port: COM6
echo 2. Install Adafruit Fingerprint Library:
echo    - Tools → Manage Libraries
echo    - Search "Adafruit Fingerprint"
echo    - Install the library
echo 3. Click Upload button (→)
echo 4. Wait for "Done uploading" message
echo ==========================================
echo.

pause
echo.
echo 🔄 Restarting backend server...
cd Backend
start "" node server.js

echo ✅ Upload process initiated!
pause