@echo off
echo ===================================
echo InfluesCO Backend Setup (Windows)
echo ===================================
echo.

REM Check if Python is installed
python --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ERROR: Python is not installed or not in PATH
    echo Please install Python 3.11+ from https://python.org
    pause
    exit /b 1
)

echo 1. Creating virtual environment...
python -m venv venv

echo 2. Activating virtual environment...
call venv\Scripts\activate.bat

echo 3. Upgrading pip...
python -m pip install --upgrade pip

echo 4. Installing dependencies...
pip install -r requirements.txt

echo 5. Copying environment file...
if not exist .env (
    copy .env.example .env
    echo Created .env file from template
) else (
    echo .env file already exists
)

echo.
echo ===================================
echo Setup Complete!
echo ===================================
echo.
echo Next steps:
echo 1. Edit .env file with your configuration
echo 2. Make sure MongoDB is running
echo 3. Run: python setup.py test   (to test database connection)
echo 4. Run: python setup.py admin  (to create admin user)
echo 5. Run: python run.py          (to start the server)
echo.
echo Alternative with Docker:
echo 1. docker-compose up -d
echo.
pause
