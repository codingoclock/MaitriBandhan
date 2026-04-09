@echo off
REM MaitriBandhan - Unified Development Server Startup Script (Windows)
REM Starts both frontend (Vite) and backend (FastAPI) servers

setlocal enabledelayedexpansion

echo ================================================
echo MaitriBandhan - Development Environment Startup
echo ================================================
echo.

REM Check if Python virtual environment exists
if not exist "venv" (
    echo Creating Python virtual environment...
    python -m venv venv
    echo [OK] Virtual environment created
)

REM Activate virtual environment
echo Activating virtual environment...
call venv\Scripts\activate.bat
if errorlevel 1 (
    echo [ERROR] Failed to activate virtual environment
    exit /b 1
)
echo [OK] Virtual environment activated

REM Install Python dependencies
echo.
echo Installing Python dependencies...
pip install -q -r requirements.txt
if errorlevel 1 (
    echo [ERROR] Failed to install Python dependencies
    exit /b 1
)
echo [OK] Python dependencies installed

REM Install Node dependencies if node_modules doesn't exist
if not exist "node_modules" (
    echo.
    echo Installing Node.js dependencies...
    call npm install --silent
    if errorlevel 1 (
        echo [ERROR] Failed to install Node dependencies
        exit /b 1
    )
    echo [OK] Node.js dependencies installed
)

REM Start backend in background
echo.
echo Starting FastAPI backend...
cd backend
start python main.py
cd ..
timeout /t 2 /nobreak > nul
echo [OK] Backend started
echo   URL: http://127.0.0.1:8000
echo   Docs: http://127.0.0.1:8000/docs
echo.

REM Start frontend in background
echo Starting Vite frontend...
call npm run dev
if errorlevel 1 (
    echo [ERROR] Failed to start frontend
    exit /b 1
)
echo [OK] Frontend started
echo   URL: http://127.0.0.1:5173

echo.
echo ================================================
echo Both servers are running!
echo ================================================
echo.
echo Frontend: http://127.0.0.1:5173
echo Backend:  http://127.0.0.1:8000
echo Docs:     http://127.0.0.1:8000/docs
echo.
echo Press Ctrl+C to stop the servers
echo.

REM Keep window open
pause
