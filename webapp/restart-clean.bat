@echo off
echo ========================================
echo  TOBBY Health - Clean Restart
echo ========================================
echo.

echo [1/4] Stopping any running servers...
taskkill /F /IM node.exe 2>nul
timeout /t 2 /nobreak >nul

echo [2/4] Clearing cache...
if exist node_modules\.cache rmdir /s /q node_modules\.cache
if exist build rmdir /s /q build
if exist .cache rmdir /s /q .cache

echo [3/4] Installing dependencies...
call npm install

echo [4/4] Starting development server...
echo.
echo ========================================
echo  Server starting...
echo  Open: http://localhost:3000
echo  Press Ctrl+C to stop
echo ========================================
echo.

call npm start
