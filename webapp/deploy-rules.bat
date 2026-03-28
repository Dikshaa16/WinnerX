@echo off
echo ========================================
echo   Deploying Firebase Database Rules
echo ========================================
echo.
echo This will fix the "Permission denied" error
echo and allow patient names to show correctly.
echo.
echo Press any key to continue...
pause >nul

echo.
echo Deploying rules to Firebase...
echo.

firebase deploy --only database

echo.
echo ========================================
if %ERRORLEVEL% EQU 0 (
    echo   SUCCESS! Rules deployed.
    echo   Refresh your browser to see changes.
) else (
    echo   ERROR! Deployment failed.
    echo   Make sure you're logged in: firebase login
)
echo ========================================
echo.
pause
