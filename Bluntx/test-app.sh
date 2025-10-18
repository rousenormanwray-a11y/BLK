#!/bin/bash

# ONESHOT Application Test Script
echo "🎱 ONESHOT Gaming Platform - Full Application Test"
echo "=================================================="
echo ""

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Test function
test_endpoint() {
    local name="$1"
    local url="$2"
    local method="${3:-GET}"
    local data="$4"
    
    echo -e "${BLUE}Testing: $name${NC}"
    
    if [ "$method" = "POST" ] && [ -n "$data" ]; then
        response=$(curl -s -X POST "$url" -H "Content-Type: application/json" -d "$data")
    else
        response=$(curl -s "$url")
    fi
    
    if echo "$response" | grep -q '"success":true'; then
        echo -e "  ${GREEN}✅ PASS${NC}"
        echo "$response" | jq . 2>/dev/null || echo "$response"
    else
        echo -e "  ${RED}❌ FAIL${NC}"
        echo "$response"
    fi
    echo ""
}

echo -e "${YELLOW}🚀 Starting ONESHOT Application Tests...${NC}"
echo ""

# Test 1: Health Check
test_endpoint "Health Check" "http://localhost:8001/api/health"

# Test 2: Send OTP
test_endpoint "Send OTP" "http://localhost:8001/api/auth/send-otp" "POST" '{"phone":"08012345678"}'

# Test 3: Verify OTP
test_endpoint "Verify OTP" "http://localhost:8001/api/auth/verify-otp" "POST" '{"phone":"08012345678","otp":"123456"}'

# Test 4: Get User Profile
test_endpoint "User Profile" "http://localhost:8001/api/auth/profile"

# Test 5: Get Wallet Balance
test_endpoint "Wallet Balance" "http://localhost:8001/api/wallet"

# Test 6: Get Wallet History
test_endpoint "Wallet History" "http://localhost:8001/api/wallet/history"

# Test 7: Get Venues
test_endpoint "Available Venues" "http://localhost:8001/api/booking/venues"

# Test 8: Get Bookings
test_endpoint "User Bookings" "http://localhost:8001/api/booking"

# Test 9: Get Challenges
test_endpoint "User Challenges" "http://localhost:8001/api/challenge"

echo -e "${GREEN}🎉 All API tests completed!${NC}"
echo ""
echo -e "${YELLOW}📱 Frontend Application:${NC}"
echo "   URL: http://localhost:3001"
echo "   Status: $(curl -s -o /dev/null -w "%{http_code}" http://localhost:3001)"
echo ""
echo -e "${YELLOW}🔗 Backend API:${NC}"
echo "   URL: http://localhost:8001"
echo "   Status: $(curl -s -o /dev/null -w "%{http_code}" http://localhost:8001/api/health)"
echo ""
echo -e "${BLUE}🎯 Ready to play! Open http://localhost:3001 in your browser${NC}"
