@echo off
echo Starting Claude Studio...
echo.

:: Kill anything on port 5173 first
for /f "tokens=5" %%a in ('netstat -ano ^| findstr ":5173 "') do (
    taskkill /PID %%a /F >nul 2>&1
)

:: Start Vite UI server in a new window
start "Claude Studio - UI" cmd /k "cd /d D:\clawstudio && npx vite"

:: Wait 4 seconds for Vite to be ready
echo Waiting for UI server to start...
timeout /t 4 /nobreak >nul

:: Launch Electron
echo Launching app window...
start "Claude Studio - App" cmd /k "cd /d D:\clawstudio && set ELECTRON_DEV=true && npx electron ."

echo.
echo Done! The app window should appear shortly.
echo Close both black windows to stop the app.
