@echo off
echo ========================================
echo  TOBBY Health - Deploy New UI
echo ========================================
echo.

echo [1/5] Backing up old files...
cd src
if not exist components-old mkdir components-old
if not exist App-old.jsx copy App.jsx App-old.jsx
if not exist index-old.css copy index.css index-old.css
echo Backup complete!

echo.
echo [2/5] Replacing with new files...
copy /Y App-new.jsx App.jsx
copy /Y index-new.css index.css
echo Files replaced!

echo.
echo [3/5] Replacing components...
if exist components-old rmdir /s /q components-old
if exist components (
    xcopy /E /I /Y components components-old
    rmdir /s /q components
)
rename components-new components
echo Components replaced!

echo.
echo [4/5] Installing dependencies...
cd ..
call npm install recharts
echo Dependencies installed!

echo.
echo [5/5] Starting development server...
echo.
echo ========================================
echo  New UI deployed!
echo  Opening http://localhost:3000
echo  Press Ctrl+C to stop
echo ========================================
echo.

call npm start
