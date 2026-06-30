@echo off
REM TraceID Hardware Integration Setup Script (Windows)
REM This script installs dependencies for R307 fingerprint scanner

echo ╔════════════════════════════════════════╗
echo ║  TraceID Hardware Integration Setup    ║
echo ╚════════════════════════════════════════╝
echo.

REM Check if Node.js is installed
where node >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo ❌ Node.js is not installed!
    echo    Please install Node.js from: https://nodejs.org/
    pause
    exit /b 1
)

echo ✅ Node.js is installed
node --version
echo.

REM Navigate to Backend directory
cd Backend
if %ERRORLEVEL% NEQ 0 (
    echo ❌ Backend directory not found!
    pause
    exit /b 1
)

echo 📦 Installing backend dependencies...
call npm install

echo.
echo 📦 Installing serial port libraries...
call npm install serialport @serialport/parser-readline

echo.
echo ✅ Dependencies installed successfully!
echo.

echo ╔════════════════════════════════════════╗
echo ║  Next Steps                            ║
echo ╚════════════════════════════════════════╝
echo.
echo 1. Connect R307 sensor to Arduino Uno:
echo    Red   → 5V
echo    Black → GND
echo    Green → Pin 2
echo    White → Pin 3
echo.
echo 2. Upload Arduino sketch:
echo    - Open Arduino IDE
echo    - Open Backend\arduino\fingerprint_verify.ino
echo    - Select Board: Arduino Uno
echo    - Select Port: COM3 (or your port)
echo    - Click Upload
echo.
echo 3. Find your Arduino COM port:
echo    - Open Device Manager
echo    - Check "Ports (COM ^& LPT)"
echo    - Note the COM port number
echo.
echo 4. Test Arduino connection:
echo    node test-arduino.js
echo.
echo 5. Start backend server:
echo    npm start
echo.
echo 6. Read full guide:
echo    See HARDWARE_INTEGRATION_GUIDE.md
echo.
echo ✨ Setup complete! Happy coding!
echo.
pause
