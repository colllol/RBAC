@echo off
chcp 65001 >nul
echo ====================================
echo   RBAC System - Startup Script
echo ====================================
echo.

REM Check if Node.js is installed
where node >nul 2>nul
if %errorlevel% neq 0 (
    echo [ERROR] Node.js is not installed!
    echo Please install Node.js from https://nodejs.org/
    pause
    exit /b 1
)

echo [INFO] Node.js version:
node -v
echo.

REM Install backend dependencies if needed
if not exist "backend\node_modules" (
    echo [INFO] Installing backend dependencies...
    cd backend
    call npm install
    cd ..
)

REM Install frontend dependencies if needed
if not exist "frontend\node_modules" (
    echo [INFO] Installing frontend dependencies...
    cd frontend
    call npm install
    cd ..
)

echo.
echo ====================================
echo   Database Setup
echo ====================================
echo.
echo [INFO] Setting up database with demo users...
cd backend
call node scripts/setup-db.js
cd ..

echo.
echo ====================================
echo   Starting Services
echo ====================================
echo.

REM Start Backend
echo [INFO] Starting Backend Server on port 3003...
start "RBAC Backend" cmd /k "cd backend && echo Backend Server Starting... && node server.js"

REM Wait for backend to start
echo [INFO] Waiting for backend to start (3 seconds)...
timeout /t 3 /nobreak >nul

REM Start Frontend
echo [INFO] Starting Frontend Development Server on port 5173...
start "RBAC Frontend" cmd /k "cd frontend && echo Frontend Server Starting... && npm run dev"

echo.
echo ====================================
echo   Application Started!
echo ====================================
echo.
echo Backend API:  http://localhost:3003
echo Frontend:     http://localhost:5173
echo.
echo Default Login Credentials:
echo   Admin:    admin / admin123
echo   Manager:  manager / manager123
echo   User:     user / user123
echo.
echo Press any key to exit this window...
pause >nul
