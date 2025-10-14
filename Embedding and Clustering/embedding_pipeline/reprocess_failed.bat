@echo off
echo ========================================
echo Reprocessing Failed Channels
echo ========================================
echo.

REM Activate virtual environment if it exists
if exist venv\Scripts\activate.bat (
    echo Activating virtual environment...
    call venv\Scripts\activate.bat
) else (
    echo No virtual environment found. Using system Python.
)

echo.
echo Starting reprocessing...
echo.

python reprocess_failed.py

echo.
echo ========================================
echo Reprocessing complete!
echo Check reprocess.log for details
echo ========================================
pause
