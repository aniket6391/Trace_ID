@echo off
echo Killing any existing Node.js processes...
taskkill /F /IM node.exe >nul 2>&1
timeout /t 2 /nobreak >nul
echo Starting BioLink Backend...
cd /d "%~dp0Backend"
node server.js
