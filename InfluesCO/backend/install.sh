#!/bin/bash

echo "==================================="
echo "InfluesCO Backend Setup (Unix/Linux/macOS)"
echo "==================================="
echo

# Check if Python is installed
if ! command -v python3 &> /dev/null; then
    echo "ERROR: Python 3 is not installed"
    echo "Please install Python 3.11+ from https://python.org"
    exit 1
fi

echo "1. Creating virtual environment..."
python3 -m venv venv

echo "2. Activating virtual environment..."
source venv/bin/activate

echo "3. Upgrading pip..."
python -m pip install --upgrade pip

echo "4. Installing dependencies..."
pip install -r requirements.txt

echo "5. Copying environment file..."
if [ ! -f .env ]; then
    cp .env.example .env
    echo "Created .env file from template"
else
    echo ".env file already exists"
fi

echo
echo "==================================="
echo "Setup Complete!"
echo "==================================="
echo
echo "Next steps:"
echo "1. Edit .env file with your configuration"
echo "2. Make sure MongoDB is running"
echo "3. Run: source venv/bin/activate  (to activate virtual environment)"
echo "4. Run: python setup.py test      (to test database connection)"
echo "5. Run: python setup.py admin     (to create admin user)"
echo "6. Run: python run.py             (to start the server)"
echo
echo "Alternative with Docker:"
echo "1. docker-compose up -d"
echo
