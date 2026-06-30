@echo off
echo ========================================
echo R307 Fingerprint Sensor Diagnostics
echo ========================================
echo.

echo Step 1: Checking if Arduino is connected...
echo.
wmic path Win32_SerialPort get DeviceID,Description,Name
echo.

echo Step 2: Listing available COM ports...
echo.
mode
echo.

echo ========================================
echo Next Steps:
echo ========================================
echo 1. Note your Arduino COM port (e.g., COM3, COM4, COM6)
echo 2. Update Backend\test-arduino.js if needed
echo 3. Run: start-arduino-bridge.bat
echo.
pause
