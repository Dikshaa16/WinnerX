@echo off
echo ========================================
echo CLEARING CACHE AND RESTARTING
echo ========================================
echo.

echo Clearing node cache...
if exist node_modules\.cache rmdir /s /q node_modules\.cache
if exist build rmdir /s /q build

echo.
echo Cache cleared!
echo.
echo Starting server...
echo.
echo IMPORTANT: Open browser in INCOGNITO MODE!
echo Press Ctrl+Shift+N then go to localhost:3000
echo.

npm start
