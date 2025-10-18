#!/bin/bash

# ONESHOT Backend Development Server Startup Script

echo "🚀 Starting ONESHOT Backend Development Server..."

# Check if PHP is available
if ! command -v php &> /dev/null; then
    echo "❌ PHP is not installed. Please install PHP 8.1+ first."
    echo "   Ubuntu/Debian: sudo apt install php php-cli php-mysql php-xml php-mbstring php-curl php-zip php-bcmath php-json"
    exit 1
fi

# Check PHP version
PHP_VERSION=$(php -r "echo PHP_MAJOR_VERSION.'.'.PHP_MINOR_VERSION;")
echo "📋 PHP Version: $PHP_VERSION"

# Check if composer is available
if ! command -v composer &> /dev/null; then
    echo "❌ Composer is not installed. Please install Composer first."
    echo "   Visit: https://getcomposer.org/download/"
    exit 1
fi

# Install dependencies if vendor doesn't exist
if [ ! -d "vendor" ]; then
    echo "📦 Installing PHP dependencies..."
    composer install
fi

# Check if .env exists
if [ ! -f ".env" ]; then
    echo "⚙️  Creating .env file..."
    cp .env.example .env
    php artisan key:generate
fi

# Set up database (SQLite for development)
echo "🗄️  Setting up database..."
touch database/database.sqlite
php artisan migrate --force

# Start the development server
echo "🌟 Starting Laravel development server on http://localhost:8000"
echo "📱 Frontend should be running on http://localhost:3000"
echo ""
echo "Press Ctrl+C to stop the server"
echo ""

php artisan serve --host=0.0.0.0 --port=8000
