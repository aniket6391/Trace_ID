@echo off
echo ========================================
echo TraceID Complete Fix Guide
echo ========================================
echo.

echo STEP 1: Close Arduino IDE completely
echo =====================================
echo 1. Close Arduino IDE Serial Monitor
echo 2. Close Arduino IDE completely
echo 3. Wait 5 seconds
echo.
pause

echo STEP 2: Kill any processes using COM6
echo =====================================
taskkill /f /im arduino.exe 2>nul
taskkill /f /im arduino_debug.exe 2>nul
taskkill /f /im java.exe 2>nul
echo Processes killed.
echo.

echo STEP 3: Upload CLEAN Arduino sketch
echo ===================================
echo 1. Open Arduino IDE
echo 2. Load: Backend/arduino/fingerprint_verify_CLEAN.ino
echo 3. Select Board: Arduino Uno
echo 4. Select Port: COM6
echo 5. Click Upload
echo 6. Wait for "Done uploading"
echo 7. DO NOT open Serial Monitor yet!
echo.
pause

echo STEP 4: Start Backend Server
echo =============================
cd Backend
echo Starting Node.js backend...
start cmd /k "node server.js"
echo Backend starting in new window...
echo.
timeout /t 3

echo STEP 5: Verify Connection
echo =========================
echo Look for these messages in backend window:
echo   ✅ Connected to Arduino on COM6
echo   🔗 Arduino fingerprint scanner ready
echo.
echo If you see these messages, the fix is complete!
echo.

echo STEP 6: Test Frontend
echo =====================
echo 1. Open http://localhost:5173 in browser
echo 2. Go to Biometric Search
echo 3. Click "R307 Hardware" 
echo 4. Should show "Scanning..." instead of "Failed to fetch"
echo.

echo ========================================
echo Fix Complete! 
echo ========================================
echo.
echo IMPORTANT NOTES:
echo - Never open Arduino Serial Monitor while backend is running
echo - Use fingerprint_verify_CLEAN.ino for biometric search
echo - Use fingerprint_enroll_FIXED.ino only for registering new users
echo.
pause