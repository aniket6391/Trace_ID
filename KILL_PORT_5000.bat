@echo off
echo Stopping any process using port 5000...
echo.

for /f "tokens=5" %%a in ('netstat -aon ^| findstr :5000 ^| findstr LISTENING') do (
    echo Found process: %%a
    taskkill /F /PID %%a
)

echo.
echo Port 5000 is now free!
echo.
pause
