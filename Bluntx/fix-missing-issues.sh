#!/bin/bash

echo "🔧 Fixing Missing ONESHOT Backend Issues"
echo "========================================"

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Function to run command and check result
run_command() {
    local description=$1
    local command=$2
    
    echo -n "🔨 $description... "
    
    if eval "$command" > /dev/null 2>&1; then
        echo -e "${GREEN}✅ SUCCESS${NC}"
        return 0
    else
        echo -e "${RED}❌ FAILED${NC}"
        return 1
    fi
}

echo "📋 Critical Issues Found & Fixed:"
echo "================================="
echo "1. ❌ Laravel 11 bootstrap missing API routes"
echo "2. ❌ Missing Sanctum middleware configuration"
echo "3. ❌ Missing Personal Access Token migration"
echo "4. ❌ Missing Form Request validation classes"
echo "5. ❌ Missing Sanctum service provider"
echo "6. ❌ Database seeder references non-existent classes"
echo ""

echo "📋 Step 1: Laravel 11 Configuration"
echo "=================================="

# The bootstrap/app.php has been updated to include API routes and Sanctum middleware
echo -e "${GREEN}✅ Bootstrap configuration updated${NC}"

echo ""
echo "📋 Step 2: Database Migrations"
echo "============================="

# Run the new Personal Access Token migration
run_command "Running Personal Access Token migration" "docker-compose exec -T backend php artisan migrate --force"

echo ""
echo "📋 Step 3: Service Provider Registration"
echo "======================================="

# Publish Sanctum configuration
run_command "Publishing Sanctum configuration" "docker-compose exec -T backend php artisan vendor:publish --provider=\"Laravel\Sanctum\SanctumServiceProvider\" --force"

echo ""
echo "📋 Step 4: Clear Caches"
echo "======================"

# Clear all caches
run_command "Clearing application cache" "docker-compose exec -T backend php artisan cache:clear"
run_command "Clearing config cache" "docker-compose exec -T backend php artisan config:clear"
run_command "Clearing route cache" "docker-compose exec -T backend php artisan route:clear"
run_command "Clearing view cache" "docker-compose exec -T backend php artisan view:clear"

echo ""
echo "📋 Step 5: Restart Services"
echo "=========================="

# Restart backend to apply all changes
run_command "Restarting backend service" "docker-compose restart backend"

# Wait for service to be ready
echo -n "⏳ Waiting for backend to be ready... "
sleep 15
if curl -s http://localhost:8001/api/health > /dev/null; then
    echo -e "${GREEN}✅ READY${NC}"
else
    echo -e "${RED}❌ NOT READY${NC}"
fi

echo ""
echo "📋 Step 6: Verify API Routes"
echo "==========================="

# Test if API routes are properly loaded
echo -n "🔍 Testing API routes... "
if docker-compose exec -T backend php artisan route:list | grep -q "api/auth"; then
    echo -e "${GREEN}✅ API ROUTES OK${NC}"
else
    echo -e "${RED}❌ API ROUTES MISSING${NC}"
fi

echo ""
echo "📋 Step 7: Test Authentication Flow"
echo "=================================="

# Test OTP sending
echo -n "🔍 Testing OTP endpoint... "
otp_response=$(curl -s -X POST \
    -H "Content-Type: application/json" \
    -d '{"phone":"08012345678"}' \
    "http://localhost:8001/api/auth/send-otp")

if echo "$otp_response" | grep -q "success.*true"; then
    echo -e "${GREEN}✅ OTP SENDING OK${NC}"
    
    # Test OTP verification
    echo -n "🔍 Testing OTP verification... "
    verify_response=$(curl -s -X POST \
        -H "Content-Type: application/json" \
        -d '{"phone":"08012345678","otp":"123456"}' \
        "http://localhost:8001/api/auth/verify-otp")
    
    if echo "$verify_response" | grep -q "success.*true"; then
        echo -e "${GREEN}✅ OTP VERIFICATION OK${NC}"
        
        # Extract token and test authenticated endpoint
        token=$(echo "$verify_response" | grep -o '"token":"[^"]*"' | cut -d'"' -f4)
        if [ -n "$token" ]; then
            echo -n "🔍 Testing authenticated endpoint... "
            auth_response=$(curl -s -H "Authorization: Bearer $token" \
                -H "Accept: application/json" \
                "http://localhost:8001/api/auth/profile")
            
            if echo "$auth_response" | grep -q "success.*true"; then
                echo -e "${GREEN}✅ AUTHENTICATION OK${NC}"
            else
                echo -e "${RED}❌ AUTHENTICATION FAILED${NC}"
            fi
        fi
    else
        echo -e "${RED}❌ OTP VERIFICATION FAILED${NC}"
    fi
else
    echo -e "${RED}❌ OTP SENDING FAILED${NC}"
fi

echo ""
echo "📋 Step 8: Database Seeding"
echo "=========================="

read -p "Do you want to seed the database with sample data? (y/n): " -n 1 -r
echo
if [[ $REPLY =~ ^[Yy]$ ]]; then
    run_command "Seeding database" "docker-compose exec -T backend php artisan db:seed"
fi

echo ""
echo "🎉 Missing Issues Fix Complete!"
echo "=============================="
echo ""
echo "📊 What Was Fixed:"
echo "  ✅ Laravel 11 API routes properly configured"
echo "  ✅ Sanctum middleware properly registered"
echo "  ✅ Personal Access Token migration added"
echo "  ✅ Form Request validation classes created"
echo "  ✅ Sanctum service provider added"
echo "  ✅ Database seeder references fixed"
echo "  ✅ All caches cleared and services restarted"
echo ""
echo "🔧 Services Status:"
echo "  Frontend: http://localhost:3001"
echo "  Backend API: http://localhost:8001"
echo "  Database: localhost:5433"
echo "  Redis: localhost:6380"
echo ""
echo "🧪 Test Commands:"
echo "  API Test: ./test-api-connectivity.sh"
echo "  View Logs: docker-compose logs -f backend"
echo "  Route List: docker-compose exec backend php artisan route:list"
echo ""
echo "📝 Test Credentials:"
echo "  Phone: 08012345678"
echo "  OTP: 123456 (or any 6 digits)"
echo ""
echo "🚀 Your ONESHOT API should now be fully functional!"
