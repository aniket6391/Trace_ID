@echo off
echo ==========================================
echo   ARDUINO UPLOAD FIX - TraceID System
echo ==========================================
echo.

echo 🛑 Step 1: Stopping backend server...
taskkill /f /im "node.exe" 2>nul
echo ✅ Backend stopped

echo.
echo 🔧 Step 2: Freeing COM6 port...
timeout /t 3 /nobreak >nul

echo.
echo 📁 Step 3: Opening correct Arduino sketch...
start "" "Backend\arduino\fingerprint_verify_FIXED.ino"

echo.
echo ⚠️  CRITICAL UPLOAD STEPS:
echo ==========================================
echo 1. In Arduino IDE:
echo    ✓ Board: Arduino Uno
echo    ✓ Port: COM6 (Arduino Uno)
echo.
echo 2. Install Required Library:
echo    ✓ Tools → Manage Libraries
echo    ✓ Search: "Adafruit Fingerprint"
echo    ✓ Install: "Adafruit Fingerprint Sensor Library"
echo.
echo 3. Upload Process:
echo    ✓ Click Upload button (→)
echo    ✓ Wait for "Done uploading"
echo    ✓ Check Serial Monitor (Ctrl+Shift+M)
echo    ✓ Should show "Found fingerprint sensor!"
echo.
echo 4. After successful upload:
echo    ✓ Close Arduino IDE
echo    ✓ Press any key here to restart backend
echo ==========================================
echo.

pause

echo.
echo 🔄 Step 4: Restarting backend server...
cd Backend
start "" cmd /k "node server.js"

echo.
echo ✅ Arduino upload process complete!
echo 🔍 Check if fingerprint sensor is now detected
echo.
pause