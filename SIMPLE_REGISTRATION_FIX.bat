@echo off
echo ========================================
echo SIMPLE REGISTRATION FIX
echo ========================================
echo.
echo PROBLEM: You're trying to register users but have 
echo the WRONG Arduino sketch loaded!
echo.
echo FOR REGISTRATION you need: fingerprint_enroll_FIXED.ino
echo FOR SEARCH you need: fingerprint_verify_CLEAN.ino
echo.
echo QUICK FIX:
echo.

echo Step 1: Stop backend
taskkill /f /im node.exe 2>nul
echo Backend stopped.
echo.

echo Step 2: Upload ENROLLMENT sketch
echo 1. Open Arduino IDE
echo 2. Load: Backend/arduino/fingerprint_enroll_FIXED.ino
echo 3. Upload to Arduino
echo 4. Close Arduino IDE
echo.
pause

echo Step 3: Start backend
cd Backend
start cmd /k "node server.js"
echo.
echo Step 4: Test registration
echo 1. Go to registration page
echo 2. Fill user details
echo 3. Click "R307 Hardware" 
echo 4. Should work for fingerprint enrollment!
echo.
pause