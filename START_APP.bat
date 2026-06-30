@echo off
echo.
echo  Killing any existing node processes...
taskkill /F /IM node.exe 2>nul
timeout /t 1 /nobreak >nul

echo  Starting Backend on port 5000...
start "BioLink Backend" cmd /k "cd /d C:\Users\asus\Desktop\BioLink\Backend && node server.js"
timeout /t 3 /nobreak >nul

echo  Starting Frontend on port 5173...
start "BioLink Frontend" cmd /k "cd /d C:\Users\asus\Desktop\BioLink\Frontend && npm run dev"
timeout /t 3 /nobreak >nul

echo.
echo  App is running!
echo  Open: http://localhost:5173
echo.
start http://localhost:5173
