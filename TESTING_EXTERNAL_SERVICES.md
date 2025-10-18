# 🧪 Testing External Services Guide

## 📋 **Testing Checklist**

### ✅ **Completed Setup**
- [x] Payment Gateway Services (Paystack, Flutterwave, Monnify)
- [x] SMS Service (Twilio, Termii, Africa's Talking)
- [x] WebSocket Server (Laravel WebSocket)
- [x] Database Migrations
- [x] API Controllers
- [x] Event Broadcasting
- [x] Configuration Files

---

## 🚀 **Quick Start Testing**

### **1. Start All Services**

```bash
# Terminal 1: Start API Server
cd Bluntx/oneshot-backend
php artisan serve --host=0.0.0.0 --port=8000

# Terminal 2: Start WebSocket Server
cd Bluntx/oneshot-backend
php artisan websockets:serve --host=0.0.0.0 --port=6001

# Terminal 3: Start Frontend
cd Bluntx/oneshot-frontend
npm start
```

### **2. Test API Endpoints**

```bash
# Health Check
curl http://localhost:8000/api/health

# Test Authentication
curl -X POST http://localhost:8000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"phone": "+2348123456789", "password": "password"}'

# Test Payment Initialization
curl -X POST http://localhost:8000/api/payment/paystack/initialize \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{"amount": 1000, "email": "test@example.com", "callback_url": "http://localhost:3000/payment/callback"}'
```

---

## 💰 **Payment Gateway Testing**

### **Paystack Testing**

1. **Get Test API Keys**
   - Go to [Paystack Dashboard](https://dashboard.paystack.com)
   - Use test keys: `pk_test_...` and `sk_test_...`

2. **Update Environment**
   ```env
   PAYSTACK_PUBLIC_KEY=pk_test_your_test_key
   PAYSTACK_SECRET_KEY=sk_test_your_test_key
   ```

3. **Test Payment Flow**
   ```bash
   # Initialize payment
   curl -X POST http://localhost:8000/api/payment/paystack/initialize \
     -H "Content-Type: application/json" \
     -H "Authorization: Bearer YOUR_TOKEN" \
     -d '{
       "amount": 1000,
       "email": "test@example.com",
       "callback_url": "http://localhost:3000/payment/callback"
     }'

   # Verify payment (use test reference)
   curl -X POST http://localhost:8000/api/payment/paystack/verify \
     -H "Content-Type: application/json" \
     -H "Authorization: Bearer YOUR_TOKEN" \
     -d '{"reference": "test_reference_123"}'
   ```

### **Flutterwave Testing**

1. **Get Test API Keys**
   - Go to [Flutterwave Dashboard](https://dashboard.flutterwave.com)
   - Use test keys: `FLWPUBK_TEST_...` and `FLWSECK_TEST_...`

2. **Update Environment**
   ```env
   FLUTTERWAVE_PUBLIC_KEY=FLWPUBK_TEST_your_test_key
   FLUTTERWAVE_SECRET_KEY=FLWSECK_TEST_your_test_key
   FLUTTERWAVE_ENCRYPTION_KEY=your_encryption_key
   ```

3. **Test Payment Flow**
   ```bash
   # Initialize payment
   curl -X POST http://localhost:8000/api/payment/flutterwave/initialize \
     -H "Content-Type: application/json" \
     -H "Authorization: Bearer YOUR_TOKEN" \
     -d '{
       "amount": 1000,
       "email": "test@example.com",
       "name": "Test User",
       "callback_url": "http://localhost:3000/payment/callback"
     }'
   ```

---

## 📱 **SMS Service Testing**

### **Twilio Testing**

1. **Get Test Credentials**
   - Go to [Twilio Console](https://console.twilio.com)
   - Get Account SID and Auth Token

2. **Update Environment**
   ```env
   SMS_DEFAULT_PROVIDER=twilio
   TWILIO_SID=your_account_sid
   TWILIO_AUTH_TOKEN=your_auth_token
   TWILIO_PHONE_NUMBER=+1234567890
   ```

3. **Test SMS Sending**
   ```bash
   # Test OTP sending
   curl -X POST http://localhost:8000/api/auth/send-otp \
     -H "Content-Type: application/json" \
     -d '{"phone": "+2348123456789"}'
   ```

### **Termii Testing**

1. **Get API Key**
   - Go to [Termii Dashboard](https://dashboard.termii.com)
   - Get your API key

2. **Update Environment**
   ```env
   SMS_DEFAULT_PROVIDER=termii
   TERMII_API_KEY=your_api_key
   TERMII_SENDER_ID=ONESHOT
   ```

---

## 🌐 **WebSocket Testing**

### **1. Test WebSocket Connection**

```javascript
// In browser console
const ws = new WebSocket('ws://localhost:6001');

ws.onopen = () => {
  console.log('✅ WebSocket connected');
};

ws.onmessage = (event) => {
  console.log('📨 Message received:', JSON.parse(event.data));
};

ws.onclose = () => {
  console.log('❌ WebSocket disconnected');
};

ws.onerror = (error) => {
  console.error('❌ WebSocket error:', error);
};
```

### **2. Test Real-time Features**

```bash
# Test location update
curl -X POST http://localhost:8000/api/websocket/location/update \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "latitude": 6.5244,
    "longitude": 3.3792,
    "accuracy": 10
  }'

# Test chat message
curl -X POST http://localhost:8000/api/websocket/chat/send \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "recipient_id": "2",
    "message": "Hello from ONESHOT!",
    "message_type": "text"
  }'
```

---

## 🎯 **Frontend Integration Testing**

### **1. Update Frontend API Service**

The frontend is already configured to use real APIs. To test:

1. **Enable Real API Mode**
   ```bash
   # In frontend directory
   echo "REACT_APP_USE_SAMPLE_DATA=false" >> .env.local
   ```

2. **Test Payment Flow**
   - Go to Wallet page
   - Click "Top Up"
   - Select payment provider
   - Test with small amount

3. **Test Real-time Features**
   - Open two browser windows
   - Login with different accounts
   - Test chat messaging
   - Test location sharing

### **2. Test All Features**

- [ ] **Authentication**: Login, OTP verification
- [ ] **Payments**: Top-up, withdrawal, transaction history
- [ ] **Location**: Nearby players, location updates
- [ ] **Chat**: Real-time messaging
- [ ] **Notifications**: Real-time notifications
- [ ] **Challenges**: Challenge creation and updates
- [ ] **Tournaments**: Tournament management
- [ ] **Admin Panel**: Admin features

---

## 🔧 **Troubleshooting**

### **Common Issues**

1. **WebSocket Connection Failed**
   ```bash
   # Check if WebSocket server is running
   curl http://localhost:6001
   
   # Restart WebSocket server
   php artisan websockets:serve --host=0.0.0.0 --port=6001
   ```

2. **Payment Gateway Errors**
   ```bash
   # Check API keys in .env
   grep PAYSTACK .env
   
   # Test with curl
   curl -X POST http://localhost:8000/api/payment/paystack/initialize \
     -H "Content-Type: application/json" \
     -d '{"amount": 1000, "email": "test@example.com", "callback_url": "http://localhost:3000"}'
   ```

3. **SMS Not Sending**
   ```bash
   # Check SMS provider configuration
   grep SMS_DEFAULT_PROVIDER .env
   
   # Test SMS service
   php artisan tinker
   >>> app(App\Services\SmsService::class)->sendOtp('+2348123456789', '123456');
   ```

### **Debug Mode**

Enable debug mode for detailed logging:

```env
APP_DEBUG=true
LOG_LEVEL=debug
```

---

## 📊 **Performance Testing**

### **Load Testing**

```bash
# Test API endpoints with multiple requests
for i in {1..10}; do
  curl -X GET http://localhost:8000/api/health &
done
wait

# Test WebSocket connections
# Use a WebSocket testing tool or browser console
```

### **Monitoring**

- Check Laravel logs: `tail -f storage/logs/laravel.log`
- Monitor WebSocket connections: Check browser network tab
- Monitor database: Check SQLite database file

---

## 🎉 **Success Criteria**

Your external services are working correctly when:

- [ ] ✅ API server responds to health checks
- [ ] ✅ WebSocket server accepts connections
- [ ] ✅ Payment gateways initialize payments
- [ ] ✅ SMS service sends OTP messages
- [ ] ✅ Real-time features work (chat, location, notifications)
- [ ] ✅ Frontend connects to real APIs
- [ ] ✅ All features work without mock data

---

## 🚀 **Next Steps**

1. **Get Real API Keys**
   - Sign up for production accounts
   - Replace test keys with live keys
   - Test in production environment

2. **Deploy to Production**
   - Set up production server
   - Configure SSL certificates
   - Set up monitoring and logging

3. **Scale Services**
   - Set up load balancing
   - Configure auto-scaling
   - Set up backup systems

**Your ONESHOT application is now fully integrated with external services! 🎯🏆**
