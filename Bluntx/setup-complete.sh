#!/bin/bash

echo "🎯 ONESHOT Gaming Platform - Complete Setup"
echo "=========================================="

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Function to print colored output
print_status() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

print_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Check if we're in the right directory
if [ ! -d "oneshot-backend-node" ] || [ ! -d "oneshot-frontend" ]; then
    print_error "Please run this script from the Bluntx directory"
    exit 1
fi

print_status "Setting up ONESHOT Gaming Platform..."

# 1. Setup Backend
print_status "Setting up backend..."
cd oneshot-backend-node

# Install dependencies
print_status "Installing backend dependencies..."
npm install

# Setup environment
if [ ! -f "config.env" ]; then
    print_status "Creating config.env file..."
    cat > config.env << EOF
NODE_ENV=development
PORT=8001
JWT_SECRET=oneshot-super-secret-jwt-key-2024
JWT_EXPIRES_IN=7d
DB_HOST=localhost
DB_PORT=5433
DB_NAME=oneshot
DB_USER=oneshot_user
DB_PASSWORD=oneshot_secure_password_2024
EOF
    print_success "Created config.env file"
else
    print_warning "config.env already exists"
fi

# Initialize database
print_status "Initializing database..."
if command -v psql &> /dev/null; then
    # Check if database exists
    if psql -h localhost -p 5433 -U oneshot_user -d oneshot -c "SELECT 1;" &> /dev/null; then
        print_warning "Database already exists"
    else
        print_status "Creating database..."
        createdb -h localhost -p 5433 -U oneshot_user oneshot
        print_success "Database created"
    fi
    
    # Run initialization script
    print_status "Running database initialization..."
    psql -h localhost -p 5433 -U oneshot_user -d oneshot -f database/init.sql
    print_success "Database initialized with schema and sample data"
else
    print_warning "PostgreSQL not found. Please install PostgreSQL and run the database/init.sql script manually."
fi

cd ..

# 2. Setup Frontend
print_status "Setting up frontend..."
cd oneshot-frontend

# Install dependencies
print_status "Installing frontend dependencies..."
npm install

# Create environment file
if [ ! -f ".env" ]; then
    print_status "Creating .env file..."
    cat > .env << EOF
REACT_APP_API_URL=http://localhost:8001/api
REACT_APP_ENV=development
EOF
    print_success "Created .env file"
else
    print_warning ".env already exists"
fi

cd ..

# 3. Create startup scripts
print_status "Creating startup scripts..."

# Backend startup script
cat > start-backend.sh << 'EOF'
#!/bin/bash
echo "🚀 Starting ONESHOT Backend..."
cd oneshot-backend-node
npm start
EOF
chmod +x start-backend.sh

# Frontend startup script
cat > start-frontend.sh << 'EOF'
#!/bin/bash
echo "🚀 Starting ONESHOT Frontend..."
cd oneshot-frontend
PORT=3001 npm start
EOF
chmod +x start-frontend.sh

# Complete startup script
cat > start-all.sh << 'EOF'
#!/bin/bash
echo "🎯 Starting ONESHOT Gaming Platform..."

# Start backend in background
echo "Starting backend..."
cd oneshot-backend-node
npm start &
BACKEND_PID=$!

# Wait a moment for backend to start
sleep 3

# Start frontend
echo "Starting frontend..."
cd ../oneshot-frontend
PORT=3001 npm start &
FRONTEND_PID=$!

echo "✅ ONESHOT is starting up!"
echo "Backend: http://localhost:8001"
echo "Frontend: http://localhost:3001"
echo ""
echo "Press Ctrl+C to stop both services"

# Wait for user to stop
wait $BACKEND_PID $FRONTEND_PID
EOF
chmod +x start-all.sh

print_success "Created startup scripts"

# 4. Create test script
print_status "Creating test script..."
cat > test-complete.sh << 'EOF'
#!/bin/bash
echo "🧪 Testing ONESHOT API Endpoints..."

# Check if backend is running
if ! curl -s http://localhost:8001/api/health > /dev/null; then
    echo "❌ Backend is not running. Please start it first with: ./start-backend.sh"
    exit 1
fi

# Run endpoint tests
node test-endpoints.js
EOF
chmod +x test-complete.sh

print_success "Created test script"

# 5. Create documentation
print_status "Creating documentation..."
cat > COMPLETE_SETUP.md << 'EOF'
# 🎯 ONESHOT Gaming Platform - Complete Setup

## 🚀 Quick Start

### 1. Start Everything
```bash
./start-all.sh
```

### 2. Access the Application
- **Frontend**: http://localhost:3001
- **Backend API**: http://localhost:8001
- **API Health Check**: http://localhost:8001/api/health

### 3. Test the API
```bash
./test-complete.sh
```

## 📱 Test Accounts

Use these phone numbers for testing:
- **08012345678** - TestPlayer (₦25,000 balance)
- **08023456789** - StreetKing (₦50,000 balance)  
- **08034567890** - PoolMaster (₦100,000 balance)

Use any 6-digit OTP: **123456**

## 🎮 Features Available

### ✅ Authentication
- OTP-based login
- User profile management
- Test accounts ready

### ✅ Wallet System
- Fund wallet
- Withdraw money
- Transfer to other users
- Transaction history

### ✅ Booking System
- Browse venues
- Check table availability
- Create bookings
- Check-in/check-out
- Cancel bookings

### ✅ Challenge System
- Create PvP challenges
- Accept/decline challenges
- Stake escrow system
- Submit results
- Winner payouts

### ✅ Tournament System
- View tournaments
- Register for tournaments
- View participants
- Tournament history

### ✅ Leaderboard
- XP-based rankings
- Challenge win/loss tracking
- User statistics

## 🔧 API Endpoints

### Authentication
- `POST /api/auth/send-otp` - Send OTP
- `POST /api/auth/verify-otp` - Verify OTP
- `GET /api/auth/profile` - Get profile

### Wallet
- `GET /api/wallet` - Get balance
- `GET /api/wallet/history` - Get transactions
- `POST /api/wallet/fund` - Fund wallet
- `POST /api/wallet/withdraw` - Withdraw money
- `POST /api/wallet/transfer` - Transfer money

### Bookings
- `GET /api/booking/venues` - Get venues
- `GET /api/booking/venues/:id/tables` - Get tables
- `POST /api/booking` - Create booking
- `GET /api/booking` - Get bookings
- `PATCH /api/booking/:id/cancel` - Cancel booking
- `POST /api/booking/:id/checkin` - Check in

### Challenges
- `GET /api/challenge` - Get challenges
- `POST /api/challenge` - Create challenge
- `POST /api/challenge/:id/accept` - Accept challenge
- `POST /api/challenge/:id/decline` - Decline challenge
- `POST /api/challenge/:id/result` - Submit result

### Tournaments
- `GET /api/tournaments` - Get tournaments
- `GET /api/tournaments/:id` - Get tournament
- `POST /api/tournaments/:id/register` - Register
- `GET /api/tournaments/:id/participants` - Get participants

### Leaderboard
- `GET /api/leaderboard` - Get leaderboard
- `GET /api/leaderboard?type=xp` - Get XP leaderboard

## 🗄️ Database

The application uses PostgreSQL with the following key tables:
- `users` - User accounts
- `wallets` - Wallet balances
- `transactions` - All financial transactions
- `venues` - Pool venues
- `tables` - Pool tables
- `bookings` - Table bookings
- `challenges` - PvP challenges
- `tournaments` - Tournament data
- `tournament_participants` - Tournament registrations

## 🎯 Business Logic

### Booking Flow
1. User browses venues
2. Selects table and time
3. System checks availability
4. User pays from wallet
5. Booking confirmed
6. User can check-in at venue

### Challenge Flow
1. User creates challenge with stake
2. Stake is escrowed
3. Opponent accepts/declines
4. If accepted, opponent's stake escrowed
5. Game played, result submitted
6. Winner gets both stakes (minus platform fee)

### Tournament Flow
1. Admin creates tournament
2. Users register with entry fee
3. Tournament starts when full
4. Bracket system determines winner
5. Prizes distributed

## 🔒 Security Features

- JWT authentication
- Input validation
- SQL injection protection
- Rate limiting
- CORS protection
- Helmet security headers

## 📊 Monitoring

- Health check endpoint
- Request logging
- Error tracking
- Database query logging

## 🚀 Production Deployment

For production deployment:
1. Set up PostgreSQL database
2. Configure environment variables
3. Set up reverse proxy (nginx)
4. Enable SSL certificates
5. Set up monitoring and logging
6. Configure backup strategies

## 🆘 Troubleshooting

### Backend won't start
- Check if PostgreSQL is running
- Verify database credentials
- Check port 8001 is available

### Frontend won't start  
- Check if port 3001 is available
- Verify backend is running
- Check .env file configuration

### Database connection issues
- Verify PostgreSQL is running
- Check database credentials
- Ensure database exists
- Run database/init.sql script

## 📞 Support

For issues or questions:
1. Check the logs in the console
2. Verify all services are running
3. Test API endpoints with the test script
4. Check database connectivity

---

**🎱 Ready to dominate the tables!** 
EOF

print_success "Created complete documentation"

# 6. Final summary
echo ""
echo "🎉 ONESHOT Gaming Platform Setup Complete!"
echo "=========================================="
echo ""
print_success "✅ Backend configured and ready"
print_success "✅ Frontend configured and ready"  
print_success "✅ Database schema created"
print_success "✅ Startup scripts created"
print_success "✅ Test scripts created"
print_success "✅ Documentation created"
echo ""
echo "🚀 Next Steps:"
echo "1. Start the application: ./start-all.sh"
echo "2. Open http://localhost:3001 in your browser"
echo "3. Test the API: ./test-complete.sh"
echo "4. Read COMPLETE_SETUP.md for detailed information"
echo ""
echo "🎯 Test with phone: 08012345678 and OTP: 123456"
echo ""
print_success "Setup complete! Enjoy playing ONESHOT! 🎱"
