@echo off
echo ==========================================
echo   QUICK FIX: COM6 ACCESS DENIED
echo ==========================================
echo.

echo Step 1: Closing Arduino IDE (if open)...
taskkill /F /IM "arduino.exe" >nul 2>&1
taskkill /F /IM "Arduino IDE.exe" >nul 2>&1

echo Step 2: Stopping backend server...
taskkill /F /IM node.exe >nul 2>&1

echo Step 3: Waiting for COM6 to be released...
timeout /t 3 >nul

echo Step 4: Restarting backend...
cd Backend
start "TraceID Backend" cmd /k "node server.js"

echo.
echo ==========================================
echo   DONE! Check the backend terminal
echo ==========================================
echo.
echo Should show: "Arduino fingerprint scanner ready"
echo If still shows error, upload fingerprint_verify.ino
echo.
pause