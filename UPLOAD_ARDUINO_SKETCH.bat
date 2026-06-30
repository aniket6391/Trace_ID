@echo off
echo ==========================================
echo   ARDUINO SKETCH UPLOAD FIX
echo ==========================================
echo.

echo Step 1: Stopping all Node.js processes...
taskkill /F /IM node.exe >nul 2>&1

echo Step 2: Closing Arduino IDE (if open)...
taskkill /F /IM "Arduino IDE.exe" >nul 2>&1
taskkill /F /IM "arduino.exe" >nul 2>&1

echo Step 3: Waiting for COM6 to be released...
timeout /t 3 >nul

echo Step 4: COM6 is now free for Arduino IDE upload
echo.
echo ==========================================
echo   NOW YOU CAN UPLOAD YOUR SKETCH!
echo ==========================================
echo.
echo 1. Open Arduino IDE
echo 2. Upload your sketch (should work now)
echo 3. Close Arduino IDE
echo 4. Run: start-backend.bat
echo.
pause