@echo off
title TRUSTMESH - Shutdown Controller
color 0C
cls

echo ===============================================================================
echo     TRUSTMESH // Shutting Down All Services...
echo ===============================================================================
echo.

:: 1. Terminate all terminal windows started by TRUSTMESH launcher
echo [*] Terminating TRUSTMESH command windows...
taskkill /F /FI "WINDOWTITLE eq TRUSTMESH*" >nul 2>&1

:: 2. Terminate any process bound to port 8000 (Backend)
echo [*] Releasing Port 8000 (Backend Engine)...
for /f "tokens=5" %%a in ('netstat -aon ^| findstr ":8000" ^| findstr "LISTENING"') do (
    taskkill /F /PID %%a >nul 2>&1
)

:: 3. Terminate any process bound to port 5173 (Frontend)
echo [*] Releasing Port 5173 (Vite Dashboard)...
for /f "tokens=5" %%a in ('netstat -aon ^| findstr ":5173" ^| findstr "LISTENING"') do (
    taskkill /F /PID %%a >nul 2>&1
)

:: 4. Terminate any running Python simulator or bridge instances in backend
wmic process where "CommandLine like '%%simulate_device.py%%'" call terminate >nul 2>&1
wmic process where "CommandLine like '%%mqtt_bridge.py%%'" call terminate >nul 2>&1

echo.
echo ===============================================================================
echo   SUCCESS: All TRUSTMESH servers, dashboards, and background tasks stopped.
echo ===============================================================================
echo.
timeout /t 3
exit
