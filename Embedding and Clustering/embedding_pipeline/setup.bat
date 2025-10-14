@echo off
REM Setup script for Embedding Pipeline on Windows

echo ========================================
echo Channel Embedding Pipeline Setup
echo ========================================
echo.

REM Check if Python is installed
python --version >nul 2>&1
if errorlevel 1 (
    echo ERROR: Python is not installed or not in PATH
    echo Please install Python 3.8 or higher
    pause
    exit /b 1
)

echo [1/4] Python found
python --version
echo.

REM Create virtual environment (optional but recommended)
echo [2/4] Do you want to create a virtual environment? (Recommended)
set /p CREATE_VENV="Enter Y for Yes, N for No: "

if /i "%CREATE_VENV%"=="Y" (
    echo Creating virtual environment...
    python -m venv venv
    call venv\Scripts\activate.bat
    echo Virtual environment created and activated
) else (
    echo Skipping virtual environment creation
)
echo.

REM Install dependencies
echo [3/4] Installing dependencies...
pip install -r requirements.txt
if errorlevel 1 (
    echo ERROR: Failed to install dependencies
    pause
    exit /b 1
)
echo Dependencies installed successfully
echo.

REM Setup environment file
echo [4/4] Setting up environment file...
if not exist .env (
    copy .env.example .env
    echo .env file created from .env.example
    echo.
    echo IMPORTANT: Please edit .env file and add your credentials:
    echo   - MONGO_URI
    echo   - POSTGRE_URI
    echo   - GROQ_API_KEY
    echo.
    echo Opening .env file in notepad...
    timeout /t 2 >nul
    notepad .env
) else (
    echo .env file already exists
)
echo.

echo ========================================
echo Setup Complete!
echo ========================================
echo.
echo Next steps:
echo 1. Make sure your .env file has all the required credentials
echo 2. Run: python main.py
echo.
echo For help, see README.md
echo.
pause
