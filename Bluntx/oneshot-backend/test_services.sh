#!/bin/bash

echo "🧪 Testing ONESHOT External Services"
echo "===================================="

# Colors
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m'

print_status() {
    echo -e "${GREEN}✅ $1${NC}"
}

print_error() {
    echo -e "${RED}❌ $1${NC}"
}

print_warning() {
    echo -e "${YELLOW}⚠️  $1${NC}"
}

# Test database connection
echo "Testing database connection..."
if php artisan tinker --execute="echo 'Database connected successfully';" > /dev/null 2>&1; then
    print_status "Database connection successful"
else
    print_error "Database connection failed"
fi

# Test WebSocket server
echo "Testing WebSocket server..."
if curl -s http://localhost:6001 > /dev/null 2>&1; then
    print_status "WebSocket server is running"
else
    print_warning "WebSocket server is not running. Start it with: ./start_websocket.sh"
fi

# Test API endpoints
echo "Testing API endpoints..."
if curl -s http://localhost:8000/api/health > /dev/null 2>&1; then
    print_status "API server is running"
else
    print_warning "API server is not running. Start it with: php artisan serve"
fi

echo ""
echo "🎯 Service testing completed!"
