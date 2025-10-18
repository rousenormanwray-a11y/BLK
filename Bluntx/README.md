# 🎱 ONESHOT Gaming Platform

A complete gaming platform for pool/billiards enthusiasts in Nigeria, featuring table bookings, PvP challenges, and integrated wallet system.

## 🚀 Quick Start

### Prerequisites
- PHP 8.3+
- Composer
- Node.js 18+ (for frontend)
- npm or yarn
- Docker & Docker Compose
- Modern web browser

### Installation & Running

1. **Clone and navigate to the project:**
   ```bash
   cd /home/richtuffs/Desktop/oneshot/Bluntx
   ```

2. **Start with Docker (Recommended):**
   ```bash
   # Build and start all services
   docker-compose up -d
   
   # Run migrations
   docker-compose exec backend php artisan migrate
   
   # Seed database (optional)
   docker-compose exec backend php artisan db:seed
   ```
   Backend will run on: `http://localhost:8001`

3. **Or start manually:**
   ```bash
   cd oneshot-backend
   composer install
   cp .env.example .env
   php artisan key:generate
   php artisan migrate
   php artisan serve --port=8001
   ```

4. **Start the Frontend:**
   ```bash
   cd oneshot-frontend
   npm install
   PORT=3001 npm start
   ```
   Frontend will run on: `http://localhost:3001`

5. **Test the Application:**
   ```bash
   ./test-laravel11-setup.sh
   ```

## 🎯 Features

### ✅ **Authentication System**
- OTP-based login with Nigerian phone numbers
- User profile management
- Test accounts for development

### 💰 **Wallet System**
- Cash and points balance
- Transaction history
- Mock payment integration ready

### 🏢 **Venue & Booking Management**
- Browse available venues
- Book tables with time slots
- Booking history and management

### ⚔️ **PvP Challenge System**
- Create and accept challenges
- Escrow system for stakes
- Challenge history and results

### 📱 **Modern UI/UX**
- Responsive React frontend
- Tailwind CSS styling
- Dark/light theme support
- Mobile-first design

## 🔗 API Endpoints

### Authentication
- `POST /api/auth/send-otp` - Send OTP to phone
- `POST /api/auth/verify-otp` - Verify OTP and login
- `GET /api/auth/profile` - Get user profile

### Wallet
- `GET /api/wallet` - Get wallet balance
- `GET /api/wallet/history` - Get transaction history

### Bookings
- `GET /api/booking/venues` - Get available venues
- `GET /api/booking` - Get user bookings

### Challenges
- `GET /api/challenge` - Get user challenges

### System
- `GET /api/health` - Health check

## 🧪 Testing

### Manual Testing
1. Open `http://localhost:3001`
2. Use phone number: `08012345678`
3. Use any 6-digit OTP: `123456`
4. Navigate through all features

### API Testing
```bash
# Health check
curl http://localhost:8001/api/health

# Send OTP
curl -X POST http://localhost:8001/api/auth/send-otp \
  -H "Content-Type: application/json" \
  -d '{"phone":"08012345678"}'

# Verify OTP
curl -X POST http://localhost:8001/api/auth/verify-otp \
  -H "Content-Type: application/json" \
  -d '{"phone":"08012345678","otp":"123456"}'
```

## 🏗️ Architecture

### Frontend (React + TypeScript)
- **Framework:** React 18 with TypeScript
- **Styling:** Tailwind CSS
- **State Management:** React Context API
- **HTTP Client:** Axios with interceptors
- **Routing:** React Router v6

### Backend (Laravel + PHP)
- **Framework:** Laravel 11
- **Language:** PHP 8.3+
- **Security:** Laravel Sanctum, CORS, Rate limiting
- **Validation:** Laravel Form Requests
- **Database:** PostgreSQL (production), SQLite (development)
- **Containerization:** Docker with PHP 8.3-FPM

## 📁 Project Structure

```
Bluntx/
├── oneshot-frontend/          # React frontend
│   ├── src/
│   │   ├── components/        # UI components
│   │   ├── contexts/          # React contexts
│   │   ├── services/          # API services
│   │   └── App.tsx           # Main app component
│   └── package.json
├── oneshot-backend/           # Laravel backend
│   ├── app/                  # Application logic
│   ├── routes/               # API routes
│   ├── database/             # Migrations and seeders
│   ├── composer.json         # PHP dependencies
│   └── .env.example          # Environment configuration
├── test-app.sh               # Test script
└── README.md
```

## 🔧 Development

### Environment Variables
Create `.env` file in `oneshot-backend/`:
```env
APP_ENV=local
APP_DEBUG=true
APP_KEY=base64:your-app-key-here
DB_CONNECTION=pgsql
DB_HOST=postgres
DB_PORT=5432
DB_DATABASE=oneshot
DB_USERNAME=oneshot_user
DB_PASSWORD=oneshot_secure_password_2024
REDIS_HOST=redis
REDIS_PASSWORD=oneshot_redis_password_2024
CACHE_DRIVER=redis
QUEUE_CONNECTION=redis
SESSION_DRIVER=redis
JWT_SECRET=your-jwt-secret-key
```

### Adding New Features
1. **Backend:** Add routes in `routes/api.php` and controllers in `app/Http/Controllers/`
2. **Frontend:** Add components in `src/components/`
3. **API Integration:** Update `src/services/api.ts`

## 🚀 Deployment

### Frontend (Vercel/Netlify)
```bash
cd oneshot-frontend
npm run build
# Deploy build/ folder
```

### Backend (Railway/Heroku)
```bash
cd oneshot-backend
# Set environment variables
# Deploy with PHP 8.3 buildpack
```

### Docker Deployment
```bash
# Build and deploy with Docker
docker-compose -f docker-compose.yml up -d

# Or use Docker Swarm/Kubernetes
docker stack deploy -c docker-compose.yml oneshot
```

## 🎮 Game Flow

1. **User Registration/Login** → OTP verification
2. **Browse Venues** → Select location and table
3. **Book Table** → Choose time slot and pay
4. **Create Challenge** → Challenge other players
5. **Play & Win** → Earn rewards and XP

## 🔮 Future Enhancements

- [ ] Real SMS integration (Twilio/African SMS providers)
- [ ] Real payment integration (Paystack/Flutterwave)
- [ ] Real-time notifications (WebSockets)
- [ ] Tournament system
- [ ] Leaderboards and rankings
- [ ] Social features (friends, chat)
- [ ] Mobile app (React Native)

## 🐛 Troubleshooting

### Port Conflicts
```bash
# Kill processes on ports
lsof -ti:3000 | xargs kill -9
lsof -ti:8001 | xargs kill -9
```

### Dependencies Issues
```bash
# Clear npm cache
npm cache clean --force
rm -rf node_modules package-lock.json
npm install
```

## 📞 Support

For issues or questions:
- Check the test script: `./test-app.sh`
- Verify both servers are running
- Check browser console for errors

---

**🎱 Ready to dominate the tables!** Open `http://localhost:3001` and start playing!
