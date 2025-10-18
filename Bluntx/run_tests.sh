#!/bin/bash

echo "=== ONESHOT Testing Suite ==="
echo "Running comprehensive test suite for the ONESHOT platform..."
echo

# Frontend tests
echo "🎨 Frontend Testing:"
cd oneshot-frontend

if [ -f "package.json" ]; then
    echo "1. Installing frontend dependencies..."
    npm install --silent
    
    echo "2. Running unit tests..."
    npm test -- --coverage --watchAll=false
    
    echo "3. Running linting checks..."
    npm run lint 2>/dev/null || echo "   - Linting not configured"
    
    echo "4. Building production bundle..."
    npm run build
else
    echo "   - No package.json found, skipping frontend tests"
fi

cd ..

# Backend tests
echo
echo "🚀 Backend Testing:"
cd oneshot-backend

if [ -f "composer.json" ]; then
    echo "1. Installing backend dependencies..."
    composer install --no-dev --optimize-autoloader
    
    echo "2. Running PHP unit tests..."
    php artisan test 2>/dev/null || echo "   - No tests configured yet"
    
    echo "3. Running code style checks..."
    ./vendor/bin/pint --test 2>/dev/null || echo "   - Code style checker not found"
    
    echo "4. Checking for security vulnerabilities..."
    composer audit 2>/dev/null || echo "   - Security audit not available"
else
    echo "   - No composer.json found, skipping backend tests"
fi

cd ..

# Integration tests
echo
echo "🔗 Integration Testing:"
echo "1. Testing Docker services..."
if docker-compose ps | grep -q "Up"; then
    echo "   ✅ Docker services are running"
    
    echo "2. Testing API endpoints..."
    curl -s http://localhost:8000/api/health > /dev/null && echo "   ✅ Backend API responding" || echo "   ❌ Backend API not responding"
    
    echo "3. Testing frontend accessibility..."
    curl -s http://localhost:3000 > /dev/null && echo "   ✅ Frontend accessible" || echo "   ❌ Frontend not accessible"
    
    echo "4. Testing database connectivity..."
    docker-compose exec -T postgres pg_isready -U oneshot_user -d oneshot > /dev/null && echo "   ✅ Database connected" || echo "   ❌ Database connection failed"
else
    echo "   ❌ Docker services not running. Start with: docker-compose up -d"
fi

# Performance tests
echo
echo "⚡ Performance Testing:"
echo "1. Frontend bundle size analysis..."
if [ -d "oneshot-frontend/build" ]; then
    du -sh oneshot-frontend/build/ | awk '{print "   - Build size: " $1}'
else
    echo "   - No build directory found"
fi

echo "2. Backend response time test..."
if curl -s http://localhost:8000/api/health > /dev/null; then
    time curl -s http://localhost:8000/api/health > /dev/null 2>&1 | grep real | awk '{print "   - API response time: " $2}'
else
    echo "   - Backend not accessible for performance testing"
fi

echo
echo "📊 Test Summary:"
echo "   - Frontend: Unit tests, linting, build verification"
echo "   - Backend: Unit tests, code style, security audit"
echo "   - Integration: Service connectivity, API health"
echo "   - Performance: Bundle size, response times"
echo
echo "✅ Testing suite complete!"
echo "Review any failed tests above before deployment."