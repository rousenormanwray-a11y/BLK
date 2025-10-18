#!/bin/bash

echo "🔧 Fixing ONESHOT Backend Issues"
echo "================================"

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

echo "📋 Step 1: Environment Setup"
echo "============================"

# Check if .env file exists
if [ ! -f "oneshot-backend/.env" ]; then
    echo "📝 Creating .env file from .env.example..."
    cp oneshot-backend/.env.example oneshot-backend/.env
    echo -e "${GREEN}✅ .env file created${NC}"
else
    echo -e "${GREEN}✅ .env file exists${NC}"
fi

echo ""
echo "📋 Step 2: Laravel Configuration"
echo "==============================="

# Generate application key if not set
run_command "Generating application key" "docker-compose exec -T backend php artisan key:generate"

# Clear application cache
run_command "Clearing application cache" "docker-compose exec -T backend php artisan cache:clear"

# Clear config cache
run_command "Clearing config cache" "docker-compose exec -T backend php artisan config:clear"

# Clear route cache
run_command "Clearing route cache" "docker-compose exec -T backend php artisan route:clear"

echo ""
echo "📋 Step 3: Database Setup"
echo "========================"

# Run migrations
run_command "Running database migrations" "docker-compose exec -T backend php artisan migrate --force"

# Check if migrations were successful
echo -n "🔍 Verifying migrations... "
if docker-compose exec -T backend php artisan migrate:status | grep -q "Ran"; then
    echo -e "${GREEN}✅ MIGRATIONS OK${NC}"
else
    echo -e "${RED}❌ MIGRATIONS FAILED${NC}"
    echo "Please check the database connection and try again."
fi

echo ""
echo "📋 Step 4: Sanctum Configuration"
echo "==============================="

# Publish Sanctum configuration
run_command "Publishing Sanctum configuration" "docker-compose exec -T backend php artisan vendor:publish --provider=\"Laravel\Sanctum\SanctumServiceProvider\" --force"

# Run Sanctum migrations
run_command "Running Sanctum migrations" "docker-compose exec -T backend php artisan migrate --force"

echo ""
echo "📋 Step 5: Service Configuration"
echo "==============================="

# Restart backend service to apply changes
run_command "Restarting backend service" "docker-compose restart backend"

# Wait for service to be ready
echo -n "⏳ Waiting for backend to be ready... "
sleep 10
if curl -s http://localhost:8001/api/health > /dev/null; then
    echo -e "${GREEN}✅ READY${NC}"
else
    echo -e "${RED}❌ NOT READY${NC}"
fi

echo ""
echo "📋 Step 6: Testing API Endpoints"
echo "==============================="

# Test health endpoint
echo -n "🔍 Testing health endpoint... "
if curl -s http://localhost:8001/api/health | grep -q "ok"; then
    echo -e "${GREEN}✅ HEALTH OK${NC}"
else
    echo -e "${RED}❌ HEALTH FAILED${NC}"
fi

# Test OTP endpoint
echo -n "🔍 Testing OTP endpoint... "
otp_response=$(curl -s -X POST \
    -H "Content-Type: application/json" \
    -d '{"phone":"08012345678"}' \
    "http://localhost:8001/api/auth/send-otp")

if echo "$otp_response" | grep -q "success.*true"; then
    echo -e "${GREEN}✅ OTP OK${NC}"
else
    echo -e "${RED}❌ OTP FAILED${NC}"
fi

echo ""
echo "📋 Step 7: Database Seeding (Optional)"
echo "====================================="

read -p "Do you want to seed the database with sample data? (y/n): " -n 1 -r
echo
if [[ $REPLY =~ ^[Yy]$ ]]; then
    run_command "Seeding database" "docker-compose exec -T backend php artisan db:seed"
fi

echo ""
echo "📋 Step 8: Final Verification"
echo "============================"

# Run comprehensive API test
echo "🧪 Running comprehensive API tests..."
if [ -f "test-api-connectivity.sh" ]; then
    ./test-api-connectivity.sh
else
    echo -e "${YELLOW}⚠️  API test script not found${NC}"
fi

echo ""
echo "🎉 Backend Fix Complete!"
echo "======================="
echo ""
echo "📊 Services Status:"
echo "  Frontend: http://localhost:3001"
echo "  Backend API: http://localhost:8001"
echo "  Database: localhost:5433"
echo "  Redis: localhost:6380"
echo ""
echo "🔧 Useful Commands:"
echo "  View logs: docker-compose logs -f backend"
echo "  Test API: ./test-api-connectivity.sh"
echo "  Database access: docker-compose exec postgres psql -U oneshot_user -d oneshot"
echo ""
echo "📝 Next Steps:"
echo "  1. Test the frontend at http://localhost:3001"
echo "  2. Use phone number 08012345678 for testing"
echo "  3. Use any 6-digit OTP for development"
echo "  4. Check logs if you encounter any issues"
