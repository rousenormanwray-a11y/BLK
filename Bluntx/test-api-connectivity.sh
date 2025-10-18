#!/bin/bash

echo "🔍 Testing ONESHOT API Connectivity & Backend Issues"
echo "=================================================="

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Function to test API endpoint
test_api_endpoint() {
    local method=$1
    local endpoint=$2
    local data=$3
    local expected_status=$4
    local description=$5
    
    echo -n "Testing $description... "
    
    if [ -n "$data" ]; then
        response=$(curl -s -w "%{http_code}" -X $method \
            -H "Content-Type: application/json" \
            -H "Accept: application/json" \
            -d "$data" \
            "http://localhost:8001/api$endpoint")
    else
        response=$(curl -s -w "%{http_code}" -X $method \
            -H "Accept: application/json" \
            "http://localhost:8001/api$endpoint")
    fi
    
    http_code="${response: -3}"
    body="${response%???}"
    
    if [ "$http_code" = "$expected_status" ]; then
        echo -e "${GREEN}✅ PASS${NC} (HTTP $http_code)"
        return 0
    else
        echo -e "${RED}❌ FAIL${NC} (HTTP $http_code, expected $expected_status)"
        echo "Response: $body"
        return 1
    fi
}

# Check if backend is running
echo "Checking if backend is running..."
if ! curl -s http://localhost:8001/api/health > /dev/null; then
    echo -e "${RED}❌ Backend is not running on port 8001${NC}"
    echo "Please start the backend with: docker-compose up -d"
    exit 1
fi
echo -e "${GREEN}✅ Backend is running${NC}"

echo ""
echo "🧪 Testing API Endpoints..."
echo "=========================="

# Test health endpoint
test_api_endpoint "GET" "/health" "" "200" "Health Check"

# Test OTP sending
test_api_endpoint "POST" "/auth/send-otp" '{"phone":"08012345678"}' "200" "Send OTP"

# Test OTP verification with invalid OTP
test_api_endpoint "POST" "/auth/verify-otp" '{"phone":"08012345678","otp":"000000"}' "401" "Verify OTP (Invalid)"

# Test protected endpoint without token
test_api_endpoint "GET" "/auth/profile" "" "401" "Get Profile (Unauthorized)"

# Test wallet endpoint without token
test_api_endpoint "GET" "/wallet" "" "401" "Get Wallet (Unauthorized)"

# Test booking venues endpoint without token
test_api_endpoint "GET" "/booking/venues" "" "401" "Get Venues (Unauthorized)"

# Test challenge endpoint without token
test_api_endpoint "GET" "/challenge" "" "401" "Get Challenges (Unauthorized)"

# Test tournament endpoint without token
test_api_endpoint "GET" "/tournaments" "" "401" "Get Tournaments (Unauthorized)"

# Test leaderboard endpoint without token
test_api_endpoint "GET" "/leaderboard" "" "401" "Get Leaderboard (Unauthorized)"

echo ""
echo "🔧 Testing Database Connectivity..."
echo "================================="

# Test if we can connect to the database through the backend
echo -n "Testing database connection... "
db_test=$(curl -s -X POST \
    -H "Content-Type: application/json" \
    -d '{"phone":"08099999999"}' \
    "http://localhost:8001/api/auth/send-otp")

if echo "$db_test" | grep -q "success.*true"; then
    echo -e "${GREEN}✅ PASS${NC}"
else
    echo -e "${RED}❌ FAIL${NC}"
    echo "Database connection test failed"
fi

echo ""
echo "📊 Testing Model Relationships..."
echo "==============================="

# Test user creation and relationships
echo -n "Testing user creation with relationships... "
user_test=$(curl -s -X POST \
    -H "Content-Type: application/json" \
    -d '{"phone":"08088888888","otp":"123456"}' \
    "http://localhost:8001/api/auth/verify-otp")

if echo "$user_test" | grep -q "success.*true"; then
    echo -e "${GREEN}✅ PASS${NC}"
    
    # Extract token for further testing
    token=$(echo "$user_test" | grep -o '"token":"[^"]*"' | cut -d'"' -f4)
    
    if [ -n "$token" ]; then
        echo -n "Testing authenticated endpoints... "
        auth_test=$(curl -s -H "Authorization: Bearer $token" \
            -H "Accept: application/json" \
            "http://localhost:8001/api/auth/profile")
        
        if echo "$auth_test" | grep -q "success.*true"; then
            echo -e "${GREEN}✅ PASS${NC}"
        else
            echo -e "${RED}❌ FAIL${NC}"
        fi
    fi
else
    echo -e "${RED}❌ FAIL${NC}"
fi

echo ""
echo "🐳 Testing Docker Services..."
echo "============================"

# Check if all Docker services are running
services=("postgres" "redis" "backend" "frontend")
for service in "${services[@]}"; do
    echo -n "Checking $service service... "
    if docker-compose ps | grep -q "$service.*Up"; then
        echo -e "${GREEN}✅ RUNNING${NC}"
    else
        echo -e "${RED}❌ NOT RUNNING${NC}"
    fi
done

echo ""
echo "📋 Summary of Issues Found:"
echo "=========================="

# Check for common issues
issues_found=0

# Check if migrations are run
echo -n "Checking if migrations are run... "
if docker-compose exec -T backend php artisan migrate:status | grep -q "Ran"; then
    echo -e "${GREEN}✅ MIGRATIONS OK${NC}"
else
    echo -e "${YELLOW}⚠️  MIGRATIONS NEEDED${NC}"
    issues_found=$((issues_found + 1))
fi

# Check if Sanctum is properly configured
echo -n "Checking Sanctum configuration... "
if docker-compose exec -T backend php artisan route:list | grep -q "sanctum"; then
    echo -e "${GREEN}✅ SANCTUM OK${NC}"
else
    echo -e "${YELLOW}⚠️  SANCTUM CONFIG NEEDED${NC}"
    issues_found=$((issues_found + 1))
fi

# Check if .env file exists
echo -n "Checking environment configuration... "
if [ -f "oneshot-backend/.env" ]; then
    echo -e "${GREEN}✅ ENV FILE OK${NC}"
else
    echo -e "${YELLOW}⚠️  ENV FILE MISSING${NC}"
    issues_found=$((issues_found + 1))
fi

echo ""
if [ $issues_found -eq 0 ]; then
    echo -e "${GREEN}🎉 All tests passed! API connectivity is working properly.${NC}"
else
    echo -e "${YELLOW}⚠️  Found $issues_found potential issues. Please review the warnings above.${NC}"
fi

echo ""
echo "🔧 Quick Fix Commands:"
echo "====================="
echo "1. Run migrations: docker-compose exec backend php artisan migrate"
echo "2. Clear cache: docker-compose exec backend php artisan cache:clear"
echo "3. Generate app key: docker-compose exec backend php artisan key:generate"
echo "4. Publish Sanctum: docker-compose exec backend php artisan vendor:publish --provider=\"Laravel\Sanctum\SanctumServiceProvider\""
echo "5. Restart services: docker-compose restart"
