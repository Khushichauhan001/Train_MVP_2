#!/bin/bash

# Start R-Vision Backend Server

echo "🚂 Starting R-Vision Backend Server..."
echo "========================================="

# Activate virtual environment
source venv/bin/activate

# Check if Flask is installed
if ! python -c "import flask" 2>/dev/null; then
    echo "❌ Flask not found. Installing dependencies..."
    pip install -r requirements.txt
fi

# Start the Flask server
echo "🔥 Starting Flask development server on http://localhost:5000"
echo "📊 API Health Check: http://localhost:5000/api/health"
echo "🗺️  Network State: http://localhost:5000/api/network/state"
echo ""
echo "✅ Server is ready for connections!"
echo "Press Ctrl+C to stop the server"
echo ""

export FLASK_ENV=development
export FLASK_DEBUG=1
python app.py
