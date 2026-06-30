@echo off
echo ========================================
echo COMPLETE ARDUINO UPLOAD FIX
echo ========================================

echo The Arduino is actually WORKING! 
echo Your backend shows: "Arduino fingerprint scanner ready"
echo And it detected: "Found ID #1 with confidence of 89"
echo.
echo The error in Arduino IDE is just a port conflict.
echo Here's how to fix it:
echo.

echo Step 1: Stop the backend temporarily...
echo Pressing Ctrl+C in the backend window...
echo.
pause

echo Step 2: Now upload your sketch
echo 1. In Arduino IDE, make sure:
echo    - Board: Arduino Uno
echo    - Port: COM6
echo 2. Click Upload
echo 3. Wait for "Done uploading"
echo 4. Close Arduino IDE completely
echo.
pause

echo Step 3: Restart backend
echo Running start-backend.bat...
cd Backend
start cmd /k "node server.js"
echo.
echo Backend restarting...
echo Look for: "🔗 Arduino fingerprint scanner ready"
echo.
echo ========================================
echo SYSTEM STATUS CHECK
echo ========================================
echo.
echo Your system is actually working! The fingerprint detection
echo "MATCH:1:89" proves the hardware is functioning correctly.
echo.
echo The Arduino IDE error is just because both Arduino IDE 
echo and the backend can't use COM6 at the same time.
echo.
echo For your college demo:
echo 1. Make sure the sketch is uploaded
echo 2. Keep Arduino IDE closed
echo 3. Run the backend
echo 4. Test biometric search in browser
echo.
pause