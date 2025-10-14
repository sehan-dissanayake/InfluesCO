@echo off
REM Run the embedding pipeline

echo ========================================
echo Channel Embedding Pipeline
echo ========================================
echo.

REM Check if virtual environment exists and activate it
if exist venv\Scripts\activate.bat (
    echo Activating virtual environment...
    call venv\Scripts\activate.bat
)

REM Check if .env file exists
if not exist .env (
    echo ERROR: .env file not found
    echo Please run setup.bat first or create .env from .env.example
    pause
    exit /b 1
)

REM Run the pipeline
echo Starting pipeline...
echo.
python main.py %*

echo.
echo Pipeline finished. Check pipeline.log for details.
pause
