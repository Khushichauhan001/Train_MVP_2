#!/bin/bash

# R-Vision MVP - Complete Startup Script
# Starts both backend and frontend simultaneously

echo "🚂 R-VISION MVP - COMPLETE STARTUP"
echo "===================================="
echo ""

# Colors for better output
RED='\033[0;31m'
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Function to print colored messages
print_status() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

print_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Check if we're in the right directory
if [ ! -d "backend" ] || [ ! -d "frontend" ]; then
    print_error "Please run this script from the r-vision-mvp directory"
    exit 1
fi

# Function to cleanup processes on exit
cleanup() {
    print_warning "Shutting down R-Vision services..."
    jobs -p | xargs -r kill
    exit 0
}

# Set trap for cleanup
trap cleanup SIGINT SIGTERM

print_status "Starting R-Vision MVP services..."
echo ""

# Step 1: Setup Backend
print_status "📱 Setting up Backend (Flask API)..."

cd backend

# Check if virtual environment exists
if [ ! -d "venv" ]; then
    print_status "Creating Python virtual environment..."
    python3 -m venv venv
fi

# Activate virtual environment and install dependencies
print_status "Activating virtual environment and installing dependencies..."
source venv/bin/activate

# Install requirements if needed
pip install -r requirements.txt > /dev/null 2>&1

# Start backend server in background
print_status "🔥 Starting Flask backend server on port 5000..."
export FLASK_ENV=development
export FLASK_DEBUG=1
python app.py &
BACKEND_PID=$!

# Wait a moment for backend to start
sleep 3

# Check if backend is running
if curl -s http://localhost:5000/api/health > /dev/null; then
    print_success "✅ Backend server is running at http://localhost:5000"
else
    print_error "❌ Failed to start backend server"
    kill $BACKEND_PID 2>/dev/null
    exit 1
fi

cd ..

# Step 2: Setup Frontend
print_status "🎨 Setting up Frontend (React Dashboard)..."

cd frontend

# Check if node_modules exists
if [ ! -d "node_modules" ]; then
    print_status "Installing Node.js dependencies..."
    npm install
else
    print_status "Node.js dependencies already installed"
fi

# Set environment variable to avoid port conflicts
export PORT=3000
export REACT_APP_API_URL=http://localhost:5000

# Start frontend server in background
print_status "🚀 Starting React frontend server on port 3000..."
npm start &
FRONTEND_PID=$!

# Wait for frontend to start
print_status "⏳ Waiting for frontend to initialize..."
sleep 15

# Check if frontend is running
if curl -s http://localhost:3000 > /dev/null; then
    print_success "✅ Frontend dashboard is running at http://localhost:3000"
else
    print_warning "⚠️ Frontend might still be starting up..."
fi

cd ..

echo ""
echo "🎉 R-VISION MVP IS NOW RUNNING!"
echo "==============================="
echo ""
print_success "🌐 Backend API: http://localhost:5000"
print_success "📊 Frontend Dashboard: http://localhost:3000"
echo ""
print_status "📋 API Health Check: http://localhost:5000/api/health"
print_status "🗺️  Network State: http://localhost:5000/api/network/state"
echo ""
echo "🎯 QUICK DEMO:"
echo "1. Open http://localhost:3000 in your browser"
echo "2. Click 'Demo: Vande Bharat Delay' button"
echo "3. Watch AI detect conflicts and provide recommendations"
echo "4. Click 'Accept & Apply' or 'Override' to test the system"
echo "5. Observe optimized train flow animation"
echo ""
echo "🎮 DEMO SCENARIOS AVAILABLE:"
echo "• Vande Bharat Express 25-minute delay"
echo "• Manual alert creation and conflict detection"
echo "• Track blockage with multiple train impact"
echo "• Platform unavailability scenarios"
echo ""
print_warning "Press Ctrl+C to stop all services"
echo ""

# Keep script running and show logs
print_status "🔍 Monitoring services (showing backend logs)..."
echo "=================================================="

# Wait for background processes
wait
