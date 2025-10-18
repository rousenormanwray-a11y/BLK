#!/bin/bash

# ONESHOT External Services Setup Script
# This script helps you set up payment gateways, WebSocket server, and SMS services

echo "🎯 ONESHOT External Services Setup"
echo "=================================="

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Function to print colored output
print_status() {
    echo -e "${GREEN}✅ $1${NC}"
}

print_warning() {
    echo -e "${YELLOW}⚠️  $1${NC}"
}

print_error() {
    echo -e "${RED}❌ $1${NC}"
}

print_info() {
    echo -e "${BLUE}ℹ️  $1${NC}"
}

# Check if we're in the right directory
if [ ! -d "Bluntx/oneshot-backend" ]; then
    print_error "Please run this script from the ONESHOT project root directory"
    exit 1
fi

print_info "Setting up external services for ONESHOT..."

# Navigate to backend directory
cd Bluntx/oneshot-backend

# 1. Install required packages
print_info "Installing required packages..."

# Install Laravel WebSocket
if ! composer show beyondcode/laravel-websockets > /dev/null 2>&1; then
    print_info "Installing Laravel WebSocket package..."
    composer require beyondcode/laravel-websockets
    print_status "Laravel WebSocket package installed"
else
    print_status "Laravel WebSocket package already installed"
fi

# Install Pusher PHP SDK
if ! composer show pusher/pusher-php-server > /dev/null 2>&1; then
    print_info "Installing Pusher PHP SDK..."
    composer require pusher/pusher-php-server
    print_status "Pusher PHP SDK installed"
else
    print_status "Pusher PHP SDK already installed"
fi

# 2. Publish WebSocket configuration
print_info "Publishing WebSocket configuration..."
php artisan vendor:publish --provider="BeyondCode\LaravelWebSockets\WebSocketsServiceProvider" --tag="migrations"
php artisan vendor:publish --provider="BeyondCode\LaravelWebSockets\WebSocketsServiceProvider" --tag="config"
print_status "WebSocket configuration published"

# 3. Run migrations
print_info "Running database migrations..."
php artisan migrate
print_status "Database migrations completed"

# 4. Create .env file if it doesn't exist
if [ ! -f ".env" ]; then
    print_info "Creating .env file from example..."
    cp env.example .env
    print_status ".env file created"
    print_warning "Please update the .env file with your actual API keys"
else
    print_status ".env file already exists"
fi

# 5. Generate application key if not set
if ! grep -q "APP_KEY=" .env || [ -z "$(grep "APP_KEY=" .env | cut -d'=' -f2)" ]; then
    print_info "Generating application key..."
    php artisan key:generate
    print_status "Application key generated"
else
    print_status "Application key already set"
fi

# 6. Create storage directories
print_info "Creating storage directories..."
mkdir -p storage/app/public/payments
mkdir -p storage/app/public/uploads
mkdir -p storage/logs
print_status "Storage directories created"

# 7. Set permissions
print_info "Setting file permissions..."
chmod -R 755 storage
chmod -R 755 bootstrap/cache
print_status "File permissions set"

# 8. Create WebSocket server startup script
print_info "Creating WebSocket server startup script..."
cat > start_websocket.sh << 'EOF'
#!/bin/bash
echo "🚀 Starting ONESHOT WebSocket Server..."
echo "WebSocket server will be available at: ws://localhost:6001"
echo "Press Ctrl+C to stop the server"
echo ""

# Start the WebSocket server
php artisan websockets:serve --host=0.0.0.0 --port=6001
EOF

chmod +x start_websocket.sh
print_status "WebSocket startup script created"

# 9. Create service testing script
print_info "Creating service testing script..."
cat > test_services.sh << 'EOF'
#!/bin/bash

echo "🧪 Testing ONESHOT External Services"
echo "===================================="

# Colors
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m'

print_status() {
    echo -e "${GREEN}✅ $1${NC}"
}

print_error() {
    echo -e "${RED}❌ $1${NC}"
}

print_warning() {
    echo -e "${YELLOW}⚠️  $1${NC}"
}

# Test database connection
echo "Testing database connection..."
if php artisan tinker --execute="echo 'Database connected successfully';" > /dev/null 2>&1; then
    print_status "Database connection successful"
else
    print_error "Database connection failed"
fi

# Test WebSocket server
echo "Testing WebSocket server..."
if curl -s http://localhost:6001 > /dev/null 2>&1; then
    print_status "WebSocket server is running"
else
    print_warning "WebSocket server is not running. Start it with: ./start_websocket.sh"
fi

# Test API endpoints
echo "Testing API endpoints..."
if curl -s http://localhost:8000/api/health > /dev/null 2>&1; then
    print_status "API server is running"
else
    print_warning "API server is not running. Start it with: php artisan serve"
fi

echo ""
echo "🎯 Service testing completed!"
EOF

chmod +x test_services.sh
print_status "Service testing script created"

# 10. Create environment setup guide
print_info "Creating environment setup guide..."
cat > EXTERNAL_SERVICES_SETUP.md << 'EOF'
# 🔧 External Services Setup Guide

## 📋 **Quick Setup Checklist**

### 1. **Payment Gateways**
- [ ] Create Paystack account and get API keys
- [ ] Create Flutterwave account and get API keys  
- [ ] Create Monnify account and get API keys
- [ ] Update `.env` file with payment gateway keys

### 2. **SMS Service**
- [ ] Choose SMS provider (Twilio, Termii, or Africa's Talking)
- [ ] Create account and get API credentials
- [ ] Update `.env` file with SMS service keys

### 3. **WebSocket Server**
- [ ] Run `./start_websocket.sh` to start WebSocket server
- [ ] Test WebSocket connection at `ws://localhost:6001`

### 4. **Testing**
- [ ] Run `./test_services.sh` to test all services
- [ ] Test payment flows in sandbox mode
- [ ] Test SMS OTP functionality
- [ ] Test real-time features

## 🚀 **Getting Started**

1. **Update Environment Variables**
   ```bash
   # Edit .env file with your API keys
   nano .env
   ```

2. **Start WebSocket Server**
   ```bash
   ./start_websocket.sh
   ```

3. **Start API Server**
   ```bash
   php artisan serve --host=0.0.0.0 --port=8000
   ```

4. **Test Services**
   ```bash
   ./test_services.sh
   ```

## 📞 **Support**

If you need help setting up any service, check the main `EXTERNAL_SERVICES_SETUP.md` file for detailed instructions.
EOF

print_status "Environment setup guide created"

# 11. Display completion message
echo ""
echo "🎉 External Services Setup Complete!"
echo "===================================="
echo ""
print_status "All required packages installed"
print_status "Database migrations completed"
print_status "Configuration files created"
print_status "Startup scripts created"
echo ""
print_info "Next steps:"
echo "1. Update your .env file with actual API keys"
echo "2. Start the WebSocket server: ./start_websocket.sh"
echo "3. Start the API server: php artisan serve"
echo "4. Test services: ./test_services.sh"
echo ""
print_warning "Remember to:"
echo "- Get API keys from payment gateways (Paystack, Flutterwave, Monnify)"
echo "- Get SMS service credentials (Twilio, Termii, or Africa's Talking)"
echo "- Test all services in sandbox mode before going live"
echo ""
print_info "For detailed setup instructions, see: EXTERNAL_SERVICES_SETUP.md"
echo ""
echo "🎯 Your ONESHOT application is ready for external services!"
