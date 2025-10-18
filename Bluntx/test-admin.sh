#!/bin/bash

# ONESHOT Admin Test Script
echo "👑 ONESHOT Admin Panel Test"
echo "=========================="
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

echo -e "${YELLOW}🚀 Testing Admin Features...${NC}"
echo ""

# Test 1: Admin Login
test_endpoint "Admin Login" "http://localhost:8001/api/auth/admin-login" "POST" '{"adminKey":"oneshot-admin-2024"}'

# Test 2: Admin Stats
test_endpoint "Admin Stats" "http://localhost:8001/api/admin/stats"

# Test 3: Admin Users
test_endpoint "Admin Users" "http://localhost:8001/api/admin/users"

# Test 4: Admin Transactions
test_endpoint "Admin Transactions" "http://localhost:8001/api/admin/transactions"

echo -e "${GREEN}🎉 Admin tests completed!${NC}"
echo ""
echo -e "${YELLOW}👑 Admin Access:${NC}"
echo "   Login: POST /api/auth/admin-login"
echo "   Key: oneshot-admin-2024"
echo "   Admin ID: 00000000-0000-0000-0000-000000000001"
echo ""
echo -e "${BLUE}🎯 Admin can now manage the entire platform!${NC}"
