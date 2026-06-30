@echo off
echo.
echo ========================================
echo   OPENING ADMIN PAGE - ALL USERS
echo ========================================
echo.
echo Opening: http://localhost:5000/admin/users
echo.
echo This page shows all 27 registered users with:
echo   - Photos
echo   - Names and Bio IDs
echo   - Contact information
echo   - Fingerprint IDs
echo   - Status badges
echo   - Registration dates
echo.
timeout /t 2 /nobreak >nul
start http://localhost:5000/admin/users
echo.
echo Admin page opened in your browser!
echo.
pause
