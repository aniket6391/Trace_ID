@echo off
echo ========================================
echo   TraceID Biometric System Launcher
echo ========================================
echo.

REM Check if MongoDB is running
echo [1/4] Checking MongoDB...
mongosh --eval "db.version()" >nul 2>&1
if %errorlevel% neq 0 (
    echo [!] MongoDB is not running!
    echo [!] Please start MongoDB first:
    echo     net start MongoDB
    echo.
    pause
    exit /b 1
)
echo [OK] MongoDB is running
echo.

REM Start Backend Server
echo [2/4] Starting Backend Server...
cd Backend
start "TraceID Backend" cmd /k "node server.js"
timeout /t 3 >nul
cd ..
echo [OK] Backend started on http://localhost:5000
echo.

REM Start Frontend
echo [3/4] Starting Frontend...
cd Frontend
start "TraceID Frontend" cmd /k "npm run dev"
timeout /t 3 >nul
cd ..
echo [OK] Frontend starting on http://localhost:5173
echo.

echo [4/4] Opening browser...
timeout /t 5 >nul
start http://localhost:5173
echo.

echo ========================================
echo   TraceID System is Running!
echo ========================================
echo.
echo Backend:  http://localhost:5000
echo Frontend: http://localhost:5173
echo.
echo Press any key to stop all services...
pause >nul

REM Stop services
taskkill /FI "WindowTitle eq TraceID Backend*" /T /F >nul 2>&1
taskkill /FI "WindowTitle eq TraceID Frontend*" /T /F >nul 2>&1

echo.
echo All services stopped.
pause
