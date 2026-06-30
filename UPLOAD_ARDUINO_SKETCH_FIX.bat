@echo off
echo ========================================
echo Arduino Sketch Upload Fix
echo ========================================

echo Step 1: Stopping backend to free COM6...
taskkill /f /im node.exe 2>nul
echo Backend stopped.

echo.
echo Step 2: Killing any Arduino processes...
taskkill /f /im arduino.exe 2>nul
taskkill /f /im arduino-cli.exe 2>nul
taskkill /f /im arduino-language-server.exe 2>nul
echo Arduino processes cleared.

echo.
echo Step 3: Waiting for COM6 to be free...
timeout /t 3 /nobreak

echo.
echo ========================================
echo COM6 PORT IS NOW FREE FOR UPLOAD!
echo ========================================
echo.
echo NEXT STEPS:
echo 1. Open Arduino IDE
echo 2. Load: Backend/arduino/fingerprint_verify_CLEAN.ino
echo 3. Select Board: Arduino Uno
echo 4. Select Port: COM6
echo 5. Click Upload (should work now!)
echo 6. Wait for "Done uploading"
echo 7. Close Arduino IDE completely
echo 8. Run start-backend.bat to restart backend
echo.
echo Press any key when upload is complete...
pause

echo.
echo Step 4: Restarting backend...
cd Backend
echo Starting backend server...
start cmd /k "node server.js"
echo.
echo Backend restarting in new window...
echo Look for: "🔗 Arduino fingerprint scanner ready"
echo.
pause