#!/bin/bash

# R-Vision MVP - System Requirements Check

echo "🔍 R-VISION MVP - SYSTEM REQUIREMENTS CHECK"
echo "==========================================="
echo ""

# Colors
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m'

print_check() {
    if [ $1 -eq 0 ]; then
        echo -e "✅ ${GREEN}$2${NC}"
    else
        echo -e "❌ ${RED}$2${NC}"
    fi
}

print_info() {
    echo -e "ℹ️  $1"
}

# Check Python
print_info "Checking Python installation..."
python3 --version > /dev/null 2>&1
print_check $? "Python 3 is installed: $(python3 --version 2>/dev/null || echo 'NOT FOUND')"

# Check pip
pip --version > /dev/null 2>&1
print_check $? "pip is installed: $(pip --version 2>/dev/null || echo 'NOT FOUND')"

# Check Node.js
print_info "Checking Node.js installation..."
node --version > /dev/null 2>&1
print_check $? "Node.js is installed: $(node --version 2>/dev/null || echo 'NOT FOUND')"

# Check npm
npm --version > /dev/null 2>&1
print_check $? "npm is installed: $(npm --version 2>/dev/null || echo 'NOT FOUND')"

# Check curl
curl --version > /dev/null 2>&1
print_check $? "curl is installed: $(curl --version 2>/dev/null | head -1 || echo 'NOT FOUND')"

# Check file watcher limits
print_info "Checking system file watcher limits..."
CURRENT_LIMIT=$(cat /proc/sys/fs/inotify/max_user_watches 2>/dev/null || echo "unknown")
if [ "$CURRENT_LIMIT" -ge 524288 ] 2>/dev/null; then
    print_check 0 "File watcher limit is sufficient: $CURRENT_LIMIT"
else
    print_check 1 "File watcher limit needs increase: $CURRENT_LIMIT (should be ≥524288)"
fi

# Check ports
print_info "Checking port availability..."
nc -z localhost 5000 > /dev/null 2>&1
if [ $? -eq 0 ]; then
    print_check 1 "Port 5000 is already in use (backend port conflict)"
else
    print_check 0 "Port 5000 is available for backend"
fi

nc -z localhost 3000 > /dev/null 2>&1
if [ $? -eq 0 ]; then
    print_check 1 "Port 3000 is already in use (frontend port conflict)"
else
    print_check 0 "Port 3000 is available for frontend"
fi

# Check project structure
print_info "Checking project structure..."
[ -d "backend" ]
print_check $? "Backend directory exists"

[ -f "backend/app.py" ]
print_check $? "Backend Flask app exists"

[ -f "backend/requirements.txt" ]
print_check $? "Backend requirements file exists"

[ -d "frontend" ]
print_check $? "Frontend directory exists"

[ -f "frontend/package.json" ]
print_check $? "Frontend package.json exists"

[ -f "frontend/src/App.tsx" ]
print_check $? "Frontend App.tsx exists"

echo ""
echo "🎯 SYSTEM READINESS SUMMARY"
echo "============================"

# Overall assessment
PYTHON_OK=$(python3 --version > /dev/null 2>&1; echo $?)
NODE_OK=$(node --version > /dev/null 2>&1; echo $?)
STRUCTURE_OK=$(([ -d "backend" ] && [ -d "frontend" ] && [ -f "backend/app.py" ] && [ -f "frontend/package.json" ]) > /dev/null 2>&1; echo $?)

if [ "$PYTHON_OK" -eq 0 ] && [ "$NODE_OK" -eq 0 ] && [ "$STRUCTURE_OK" -eq 0 ]; then
    echo -e "🎉 ${GREEN}SYSTEM IS READY!${NC}"
    echo ""
    echo "✅ All requirements met - R-Vision MVP can be started"
    echo ""
    echo "🚀 TO START THE APPLICATION:"
    echo "   ./start_rvision.sh"
    echo ""
    echo "🌐 EXPECTED URLS:"
    echo "   Backend API:  http://localhost:5000"
    echo "   Frontend:     http://localhost:3000"
else
    echo -e "⚠️  ${YELLOW}SYSTEM NEEDS ATTENTION${NC}"
    echo ""
    echo "Please resolve the ❌ issues above before running R-Vision MVP"
    echo ""
    
    if [ "$PYTHON_OK" -ne 0 ]; then
        echo "🐍 Install Python 3: sudo apt install python3 python3-pip"
    fi
    
    if [ "$NODE_OK" -ne 0 ]; then
        echo "🟢 Install Node.js: sudo apt install nodejs npm"
    fi
    
    if [ "$CURRENT_LIMIT" -lt 524288 ] 2>/dev/null; then
        echo "👁️  Fix file watchers: echo fs.inotify.max_user_watches=524288 | sudo tee -a /etc/sysctl.conf && sudo sysctl -p"
    fi
fi

echo ""
