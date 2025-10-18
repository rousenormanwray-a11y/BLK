#!/bin/bash

echo "🎱 Testing ONESHOT Laravel Backend Setup"
echo "========================================"

# Check if Laravel backend directory exists
if [ ! -d "oneshot-backend" ]; then
    echo "❌ Laravel backend directory not found"
    exit 1
fi

echo "✅ Laravel backend directory found"

# Check if composer.json exists
if [ ! -f "oneshot-backend/composer.json" ]; then
    echo "❌ composer.json not found"
    exit 1
fi

echo "✅ composer.json found"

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

echo ""
echo "🎉 Laravel backend setup verification complete!"
echo ""
echo "Next steps:"
echo "1. Copy .env.example to .env in oneshot-backend/"
echo "2. Generate application key: php artisan key:generate"
echo "3. Run migrations: php artisan migrate"
echo "4. Start the server: php artisan serve --port=8001"
echo ""
echo "Backend will be available at: http://localhost:8001"
