@echo off
REM Quick setup script for Windows users
REM This script sets up both backend and frontend

echo.
echo ========================================
echo AI for Indian Investor - Quick Setup
echo ========================================
echo.

REM Check Python
python --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Python not found. Please install Python 3.9+
    echo    Download from: https://www.python.org/
    pause
    exit /b 1
)

echo ✅ Python found
echo.

REM Check Node
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Node.js not found. Please install Node 18+
    echo    Download from: https://nodejs.org/
    pause
    exit /b 1
)

echo ✅ Node.js found
echo.

REM Setup Backend
echo Installing backend dependencies...
cd backend

if not exist "venv" (
    echo Creating Python virtual environment...
    python -m venv venv
)

call venv\Scripts\activate.bat

echo Installing Python packages...
pip install -r requirements.txt -q

if not exist ".env" (
    echo.
    echo ⚠️  !IMPORTANT! Environment setup required:
    echo.
    echo 1. Open backend\.env
    echo 2. Replace 'sk-your-openai-key-here' with your OpenAI API key
    echo 3. Replace other API keys if you have them (optional)
    echo.
    echo Get free API keys from:
    echo   - OpenAI: https://platform.openai.com/account/api-keys
    echo   - Finnhub: https://finnhub.io/
    echo   - NewsAPI: https://newsapi.org/
    echo.
    echo Press any key once you've updated .env...
    pause
)

echo.
echo ✅ Backend setup complete!
echo.
echo 🚀 Starting backend server...
echo    Backend will run on: http://localhost:8000
echo    API docs: http://localhost:8000/docs
echo.
echo Keep this window open!
echo.

REM Start backend in a new window if not already in terminal
if "%1"=="" (
    REM Don't use 'start' so script can manage lifecycle
)

REM Start Python server
cd ..
cd backend
call venv\Scripts\activate.bat
python main.py

pause
