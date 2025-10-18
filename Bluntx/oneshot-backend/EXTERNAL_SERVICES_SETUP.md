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
