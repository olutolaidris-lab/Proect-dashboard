@echo off
echo ========================================
echo   Starting ClinicCare JSON Server
echo ========================================
echo.
echo Server will run on: http://localhost:3000
echo.
echo Press Ctrl+C to stop the server
echo.
echo ========================================
echo.

cd /d "%~dp0"
call npm start

pause
