@echo off
echo ==========================================
echo   FIXING ARDUINO CONNECTION - TraceID
echo ==========================================
echo.

echo 🛑 Step 1: Stopping all processes using COM6...
taskkill /f /im "node.exe" 2>nul
taskkill /f /im "Arduino IDE.exe" 2>nul
taskkill /f /im "arduino.exe" 2>nul
echo ✅ Processes stopped

echo.
echo 🔧 Step 2: Freeing COM6 port...
timeout /t 5 /nobreak >nul

echo.
echo 📁 Step 3: Opening the CORRECT Arduino sketch...
echo    Using: fingerprint_verify_FIXED.ino (already working)
start "" "Backend\arduino\fingerprint_verify_FIXED.ino"

echo.
echo ⚠️  CRITICAL UPLOAD STEPS:
echo ==========================================
echo 1. In Arduino IDE:
echo    ✓ Board: Arduino Uno
echo    ✓ Port: COM6 (Arduino Uno)
echo.
echo 2. Library Check:
echo    ✓ Tools → Manage Libraries
echo    ✓ Search: "Adafruit Fingerprint"
echo    ✓ Install if not present
echo.
echo 3. Upload Process:
echo    ✓ Click Upload button (→)
echo    ✓ Wait for "Done uploading"
echo    ✓ Serial Monitor should show:
echo      "Found fingerprint sensor!"
echo      "Waiting for valid finger..."
echo.
echo 4. Hardware Check:
echo    ✓ R307 VCC (Red) → Arduino 5V
echo    ✓ R307 GND (Black) → Arduino GND
echo    ✓ R307 TX (Green) → Arduino Pin 2
echo    ✓ R307 RX (White) → Arduino Pin 3
echo.
echo 5. After successful upload:
echo    ✓ Close Arduino IDE completely
echo    ✓ Press any key here to restart backend
echo ==========================================
echo.

pause

echo.
echo 🔄 Step 4: Restarting backend with Arduino connection...
cd Backend
echo Starting TraceID backend server...
node server.js

pause