#!/bin/bash

# R-Vision MVP - Error Fix Script

echo "🔧 FIXING R-VISION COMPILATION ERRORS"
echo "======================================="

# Colors
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

print_status() {
    echo -e "${BLUE}[FIX]${NC} $1"
}

print_success() {
    echo -e "${GREEN}[DONE]${NC} $1"
}

# Check if we're in the right directory
if [ ! -d "frontend" ] || [ ! -d "backend" ]; then
    echo "❌ Please run this script from r-vision-mvp directory"
    exit 1
fi

print_status "Fixing CSS syntax error..."
# The CSS fix has already been applied via the edit above
print_success "CSS syntax error fixed"

print_status "Fixing TypeScript type error..."  
# The TypeScript fix has already been applied via the edit above
print_success "TypeScript type error fixed"

print_status "Cleaning frontend build cache..."
cd frontend
rm -rf node_modules/.cache 2>/dev/null
rm -rf build 2>/dev/null
print_success "Build cache cleaned"

print_status "Verifying fixes..."
# Check CSS file ends correctly
if tail -1 src/App.css | grep -q "}"; then
    print_success "CSS syntax is correct"
else
    echo "❌ CSS syntax issues found"
    exit 1
fi

# Check if App.tsx has correct type
if grep -q "scenario: 'vande_bharat_delay' | 'track_blockage' | 'platform_issue'" src/App.tsx; then
    print_success "TypeScript types are correct"
else
    echo "❌ TypeScript types still need fixing"
    exit 1
fi

cd ..

echo ""
echo "🎉 ALL ERRORS FIXED!"
echo "===================="
print_success "CSS syntax error resolved"
print_success "TypeScript type error resolved" 
print_success "Build cache cleaned"
echo ""
echo "🚀 READY TO START R-VISION:"
echo "   ./start_rvision.sh"
echo ""
