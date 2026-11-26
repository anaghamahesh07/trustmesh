@echo off
setlocal enabledelayedexpansion
title TRUSTMESH - Control Hub
color 0A
cls

echo ===============================================================================
echo     TRUSTMESH : Intelligent IoT Zero-Trust Anomaly Orchestrator
echo ===============================================================================
echo.
echo [*] Initializing system components...
echo.

:: 1. Ensure Python Virtual Environment exists
if not exist "backend\venv\Scripts\python.exe" (
    echo [!] Virtual environment not found. Creating backend\venv...
    py -m venv backend\venv 2>nul || python -m venv backend\venv
    echo [*] Installing backend dependencies...
    backend\venv\Scripts\pip install -r backend\requirements.txt
)

:: 2. Ensure Frontend dependencies exist
if not exist "frontend\node_modules" (
    echo [!] Frontend dependencies not found. Running npm install in frontend...
    cd frontend && npm install && cd ..
)

:: 3. Ensure Mosquitto Broker service is running
sc query mosquitto | find "RUNNING" >nul
if %ERRORLEVEL% neq 0 (
    echo [!] Mosquitto service is not running. Attempting to start...
    net start mosquitto >nul 2>&1
)

:: 4. Stop any stale processes holding ports 8000 or 5173
for /f "tokens=5" %%a in ('netstat -aon ^| findstr ":8000" ^| findstr "LISTENING"') do taskkill /F /PID %%a >nul 2>&1
for /f "tokens=5" %%a in ('netstat -aon ^| findstr ":5173" ^| findstr "LISTENING"') do taskkill /F /PID %%a >nul 2>&1

:: 5. Launch FastAPI Backend Server
echo [1/4] Starting FastAPI Core Engine (Port 8000)...
start "TRUSTMESH [1/4] - Backend Engine" cmd /k "cd backend && .\venv\Scripts\activate && uvicorn main:app --host 0.0.0.0 --port 8000 --reload"

:: Wait 2 seconds for backend to initialize
timeout /t 2 /nobreak >nul

:: 6. Launch MQTT LAN Bridge
echo [2/4] Starting MQTT LAN Bridge (Port 1883)...
start "TRUSTMESH [2/4] - MQTT LAN Bridge" cmd /k "cd backend && .\venv\Scripts\activate && python mqtt_bridge.py"

:: 7. Launch Simulated IoT Node
echo [3/4] Starting ESP32 Device Simulator...
start "TRUSTMESH [3/4] - ESP32 Node Simulator" cmd /k "cd backend && .\venv\Scripts\activate && python simulate_device.py"

:: 8. Launch Vite Frontend Dashboard
echo [4/4] Starting Vite Operations Dashboard (Port 5173)...
start "TRUSTMESH [4/4] - SOC Operations Dashboard" cmd /k "cd frontend && npm run dev"

:: Wait 3 seconds for Vite dev server, then open browser
timeout /t 3 /nobreak >nul
echo.
echo [*] Launching SOC Dashboard in your browser...
start http://localhost:5173

echo.
echo ===============================================================================
echo   ALL TRUSTMESH SERVICES ARE RUNNING!
echo ===============================================================================
echo   * SOC Operations Dashboard : http://localhost:5173
echo   * FastAPI Engine / Swagger : http://localhost:8000/docs
echo   * Telemetry WebSocket      : ws://localhost:8000/ws/telemetry
echo   * MQTT Local Broker        : localhost:1883
echo ===============================================================================
echo.
echo Tip:
echo  - To test physical ESP32, plug it in and ensure it connects to your Wi-Fi hotspot.
echo  - To close all TRUSTMESH services cleanly, double-click: stop_trustmesh.bat
echo.
echo Press any key to minimize this launcher window...
pause >nul
