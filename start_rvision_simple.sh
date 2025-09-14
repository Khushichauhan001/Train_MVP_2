#!/bin/bash

# R-Vision MVP - Simple Startup (Build Mode)
# Alternative startup without file watching issues

echo "🚂 R-VISION MVP - SIMPLE STARTUP (BUILD MODE)"
echo "=============================================="
echo ""

# Colors
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
NC='\033[0m'

print_status() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

print_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

# Check directory
if [ ! -d "backend" ] || [ ! -d "frontend" ]; then
    echo "❌ Please run this script from the r-vision-mvp directory"
    exit 1
fi

# Cleanup function
cleanup() {
    print_warning "Shutting down R-Vision services..."
    jobs -p | xargs -r kill 2>/dev/null
    exit 0
}

trap cleanup SIGINT SIGTERM

# Step 1: Start Backend
print_status "🔥 Starting Backend Server..."
cd backend

# Setup virtual environment
if [ ! -d "venv" ]; then
    python3 -m venv venv
fi

source venv/bin/activate
pip install -r requirements.txt > /dev/null 2>&1

# Start backend in background
python app.py &
BACKEND_PID=$!
sleep 3

# Check backend
if curl -s http://localhost:5000/api/health > /dev/null; then
    print_success "✅ Backend running at http://localhost:5000"
else
    echo "❌ Backend failed to start"
    exit 1
fi

cd ..

# Step 2: Build and Serve Frontend
print_status "🏗️  Building Frontend (Production Build)..."
cd frontend

# Install dependencies if needed
if [ ! -d "node_modules" ]; then
    print_status "Installing dependencies..."
    npm install
fi

# Create production build
print_status "Creating optimized production build..."
export REACT_APP_API_URL=http://localhost:5000
npm run build

# Serve the build using a simple HTTP server
if command -v python3 >/dev/null 2>&1; then
    print_status "🚀 Serving frontend using Python HTTP server..."
    cd build
    python3 -m http.server 3000 > /dev/null 2>&1 &
    FRONTEND_PID=$!
elif command -v python >/dev/null 2>&1; then
    print_status "🚀 Serving frontend using Python HTTP server..."
    cd build
    python -m SimpleHTTPServer 3000 > /dev/null 2>&1 &
    FRONTEND_PID=$!
else
    print_warning "Python not found, trying npx serve..."
    npx serve -s build -l 3000 > /dev/null 2>&1 &
    FRONTEND_PID=$!
fi

sleep 5

# Check frontend
if curl -s http://localhost:3000 > /dev/null; then
    print_success "✅ Frontend running at http://localhost:3000"
else
    print_warning "⚠️ Frontend might still be starting..."
fi

cd ..

echo ""
echo "🎉 R-VISION MVP IS NOW RUNNING (BUILD MODE)!"
echo "============================================="
echo ""
print_success "🌐 Backend API: http://localhost:5000"
print_success "📊 Frontend Dashboard: http://localhost:3000"
echo ""
print_status "📋 API Health: http://localhost:5000/api/health"
print_status "🗺️  Network State: http://localhost:5000/api/network/state"
echo ""
echo "🎯 DEMO INSTRUCTIONS:"
echo "1. Open http://localhost:3000 in your browser"
echo "2. Click 'Demo: Vande Bharat Delay' button"  
echo "3. Watch AI conflict detection in action"
echo "4. Test Accept/Override functionality"
echo "5. Observe train animation updates"
echo ""
print_warning "Press Ctrl+C to stop all services"
print_status "Services are running in background..."

# Keep script alive
while true; do
    sleep 10
    # Check if services are still running
    if ! kill -0 $BACKEND_PID 2>/dev/null; then
        echo "❌ Backend process died"
        break
    fi
    if ! kill -0 $FRONTEND_PID 2>/dev/null; then
        echo "❌ Frontend process died" 
        break
    fi
done

cleanup
