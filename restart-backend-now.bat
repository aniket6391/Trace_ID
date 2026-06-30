@echo off
echo ========================================
echo Restarting Backend to Connect to COM6
echo ========================================

echo Step 1: Killing Arduino processes...
taskkill /f /im arduino.exe 2>nul
taskkill /f /im arduino-cli.exe 2>nul
taskkill /f /im arduino-language-server.exe 2>nul
echo Arduino processes killed.

echo.
echo Step 2: Stopping current backend...
taskkill /f /im node.exe 2>nul
echo Backend stopped.

echo.
echo Step 3: Waiting 3 seconds for port to free...
timeout /t 3 /nobreak

echo.
echo Step 4: Starting fresh backend...
cd Backend
echo Starting Node.js backend on COM6...
node server.js