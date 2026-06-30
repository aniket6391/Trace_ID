@echo off
title Arduino Bridge - R307 Fingerprint Sensor
color 0A

echo ========================================
echo Starting Arduino Bridge for R307
echo ========================================
echo.
echo This connects your R307 sensor to the backend.
echo Keep this window open while using the app!
echo.
echo Press Ctrl+C to stop
echo ========================================
echo.

cd Backend
node test-arduino.js

pause
