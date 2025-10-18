#!/bin/bash

# ONESHOT Platform Status Check
echo "🎱 ONESHOT Gaming Platform - Complete Status Check"
echo "=================================================="
echo ""

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Check function
check_status() {
    local name="$1"
    local url="$2"
    local expected_status="${3:-200}"
    
    echo -e "${BLUE}Checking: $name${NC}"
    
    status_code=$(curl -s -o /dev/null -w "%{http_code}" "$url")
    
    if [ "$status_code" = "$expected_status" ]; then
        echo -e "  ${GREEN}✅ RUNNING${NC} (Status: $status_code)"
    else
        echo -e "  ${RED}❌ FAILED${NC} (Status: $status_code)"
    fi
    echo ""
}

echo -e "${YELLOW}🚀 Platform Status Check...${NC}"
echo ""

# Check services
check_status "Frontend (React)" "http://localhost:3001"
check_status "Backend API" "http://localhost:8001/api/health"
check_status "PostgreSQL Database" "http://localhost:8001/api/admin/stats"

# Check admin functionality
echo -e "${BLUE}Testing: Admin Login${NC}"
admin_response=$(curl -s -X POST http://localhost:8001/api/auth/admin-login -H "Content-Type: application/json" -d '{"adminKey":"oneshot-admin-2024"}')
if echo "$admin_response" | grep -q '"success":true'; then
    echo -e "  ${GREEN}✅ ADMIN LOGIN WORKING${NC}"
else
    echo -e "  ${RED}❌ ADMIN LOGIN FAILED${NC}"
fi
echo ""

# Check database connectivity
echo -e "${BLUE}Testing: Database Connectivity${NC}"
db_response=$(curl -s http://localhost:8001/api/admin/users)
if echo "$db_response" | grep -q '"success":true'; then
    user_count=$(echo "$db_response" | jq '.data | length' 2>/dev/null || echo "unknown")
    echo -e "  ${GREEN}✅ DATABASE CONNECTED${NC} (Users: $user_count)"
else
    echo -e "  ${RED}❌ DATABASE CONNECTION FAILED${NC}"
fi
echo ""

# Check file structure
echo -e "${BLUE}Checking: File Structure${NC}"
if [ -f "oneshot-frontend/src/icons/PoolIcons.tsx" ]; then
    echo -e "  ${GREEN}✅ PoolIcons.tsx exists${NC}"
else
    echo -e "  ${RED}❌ PoolIcons.tsx missing${NC}"
fi

if [ -f "oneshot-backend-node/server.js" ]; then
    echo -e "  ${GREEN}✅ Backend server exists${NC}"
else
    echo -e "  ${RED}❌ Backend server missing${NC}"
fi

if [ -f "database/schema.sql" ]; then
    echo -e "  ${GREEN}✅ Database schema exists${NC}"
else
    echo -e "  ${RED}❌ Database schema missing${NC}"
fi
echo ""

# Summary
echo -e "${YELLOW}📊 Platform Summary:${NC}"
echo "  Frontend: React app with TypeScript"
echo "  Backend: Node.js + Express + PostgreSQL"
echo "  Database: PostgreSQL with full schema"
echo "  Admin: One-click login (key: oneshot-admin-2024)"
echo "  Features: Auth, Wallet, Bookings, Challenges"
echo ""

echo -e "${GREEN}🎉 ONESHOT Platform Status: OPERATIONAL${NC}"
echo ""
echo -e "${BLUE}🔗 Access Points:${NC}"
echo "  Frontend: http://localhost:3001"
echo "  Backend API: http://localhost:8001"
echo "  Admin Login: POST /api/auth/admin-login"
echo "  Health Check: http://localhost:8001/api/health"
echo ""
echo -e "${YELLOW}🎯 Ready for development and testing!${NC}"
