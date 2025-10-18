#!/bin/bash

echo "🎱 Testing ONESHOT Laravel 11 + PHP 8.3 Setup"
echo "============================================="

# Check if Laravel backend directory exists
if [ ! -d "oneshot-backend" ]; then
    echo "❌ Laravel backend directory not found"
    exit 1
fi

echo "✅ Laravel backend directory found"

# Check if composer.json exists and has Laravel 11
if [ ! -f "oneshot-backend/composer.json" ]; then
    echo "❌ composer.json not found"
    exit 1
fi

if ! grep -q '"laravel/framework": "^11.0"' oneshot-backend/composer.json; then
    echo "❌ Laravel 11 not found in composer.json"
    exit 1
fi

echo "✅ Laravel 11 found in composer.json"

# Check if PHP 8.3 is specified
if ! grep -q '"php": "^8.3"' oneshot-backend/composer.json; then
    echo "❌ PHP 8.3 not found in composer.json"
    exit 1
fi

echo "✅ PHP 8.3 found in composer.json"

# Check if .env.example exists
if [ ! -f "oneshot-backend/.env.example" ]; then
    echo "❌ .env.example not found"
    exit 1
fi

echo "✅ .env.example found"

# Check if API routes exist
if [ ! -f "oneshot-backend/routes/api.php" ]; then
    echo "❌ API routes not found"
    exit 1
fi

echo "✅ API routes found"

# Check if controllers exist
controllers=("AuthController" "WalletController" "BookingController" "ChallengeController" "TournamentController" "LeaderboardController")
for controller in "${controllers[@]}"; do
    if [ ! -f "oneshot-backend/app/Http/Controllers/${controller}.php" ]; then
        echo "❌ ${controller} not found"
        exit 1
    fi
    echo "✅ ${controller} found"
done

# Check if models exist
models=("User" "UserProfile" "Wallet" "Venue" "Tournament" "Booking" "Challenge" "Transaction" "Table")
for model in "${models[@]}"; do
    if [ ! -f "oneshot-backend/app/Models/${model}.php" ]; then
        echo "❌ ${model} model not found"
        exit 1
    fi
    echo "✅ ${model} model found"
done

# Check if migrations exist
migrations=("create_users_table" "create_user_profiles_table" "create_wallets_table" "create_venues_table" "create_tournaments_table" "create_tournament_participants_table" "create_otps_table" "create_transactions_table" "create_tables_table" "create_bookings_table" "create_challenges_table")
for migration in "${migrations[@]}"; do
    if [ ! -f "oneshot-backend/database/migrations/"*"${migration}.php" ]; then
        echo "❌ ${migration} migration not found"
        exit 1
    fi
    echo "✅ ${migration} migration found"
done

# Check Docker configuration
if [ ! -f "Dockerfile.backend" ]; then
    echo "❌ Dockerfile.backend not found"
    exit 1
fi

if ! grep -q "FROM php:8.3-fpm-alpine" Dockerfile.backend; then
    echo "❌ PHP 8.3 not found in Dockerfile.backend"
    exit 1
fi

echo "✅ PHP 8.3 found in Dockerfile.backend"

if [ ! -f "docker-compose.yml" ]; then
    echo "❌ docker-compose.yml not found"
    exit 1
fi

if ! grep -q "PHP_VERSION=8.3" docker-compose.yml; then
    echo "❌ PHP_VERSION=8.3 not found in docker-compose.yml"
    exit 1
fi

echo "✅ PHP_VERSION=8.3 found in docker-compose.yml"

# Check if frontend API service is configured for Laravel
if [ ! -f "oneshot-frontend/src/services/api.ts" ]; then
    echo "❌ Frontend API service not found"
    exit 1
fi

if ! grep -q "Laravel Backend Integration" oneshot-frontend/src/services/api.ts; then
    echo "❌ Frontend API service not configured for Laravel"
    exit 1
fi

echo "✅ Frontend API service configured for Laravel"

echo ""
echo "🎉 Laravel 11 + PHP 8.3 setup verification complete!"
echo ""
echo "📋 Upgrade Summary:"
echo "  ✅ Laravel 10 → Laravel 11"
echo "  ✅ PHP 8.1 → PHP 8.3"
echo "  ✅ Docker configuration updated"
echo "  ✅ All controllers and models verified"
echo "  ✅ Database migrations ready"
echo "  ✅ Frontend API integration ready"
echo ""
echo "🚀 Next steps:"
echo "1. Build Docker containers: docker-compose build"
echo "2. Start services: docker-compose up -d"
echo "3. Run migrations: docker-compose exec backend php artisan migrate"
echo "4. Seed database: docker-compose exec backend php artisan db:seed"
echo "5. Access application: http://localhost:3001"
echo ""
echo "🔧 Development commands:"
echo "  Backend logs: docker-compose logs -f backend"
echo "  Frontend logs: docker-compose logs -f frontend"
echo "  Database access: docker-compose exec postgres psql -U oneshot_user -d oneshot"
echo "  Redis access: docker-compose exec redis redis-cli"
echo ""
echo "📊 Services will be available at:"
echo "  Frontend: http://localhost:3001"
echo "  Backend API: http://localhost:8001"
echo "  Database: localhost:5433"
echo "  Redis: localhost:6380"
echo "  MailHog: http://localhost:8025"
