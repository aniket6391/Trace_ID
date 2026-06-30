@echo off
echo ========================================
echo   FIXING ARDUINO CONNECTION ISSUE
echo ========================================
echo.

echo Step 1: Killing all Node.js processes...
taskkill /F /IM node.exe >nul 2>&1

echo Step 2: Waiting for COM port to be released...
timeout /t 2 >nul

echo Step 3: Checking Arduino connection...
echo.
echo IMPORTANT: Make sure Arduino is:
echo   - Connected to USB (COM6)
echo   - Loaded with fingerprint_verify.ino sketch
echo   - Arduino IDE is CLOSED
echo.

echo Step 4: Starting backend server...
cd Backend
start "TraceID Backend" cmd /k "node server.js"

echo.
echo ========================================
echo   TROUBLESHOOTING STEPS:
echo ========================================
echo.
echo If still not working:
echo 1. Open Arduino IDE
echo 2. Upload Backend/arduino/fingerprint_verify.ino
echo 3. Close Arduino IDE completely
echo 4. Run this script again
echo.
echo For biometric search: Use fingerprint_verify.ino
echo For registration: Use fingerprint_enroll.ino
echo.
pause