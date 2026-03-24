@echo off
echo Stopping Claude Studio...

:: Kill Electron
taskkill /IM electron.exe /F >nul 2>&1

:: Kill Vite (node process on port 5173)
for /f "tokens=5" %%a in ('netstat -ano ^| findstr ":5173 "') do (
    taskkill /PID %%a /F >nul 2>&1
)

echo Stopped.
timeout /t 2 /nobreak >nul
