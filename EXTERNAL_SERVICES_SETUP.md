# 🔧 External Services Setup Guide

## 📋 **Overview**

This guide will help you set up the external services needed for your ONESHOT application:

1. **Payment Gateways** (Paystack, Flutterwave, Monnify)
2. **WebSocket Server** (Laravel WebSocket)
3. **SMS Service** (OTP Authentication)

---

## 💰 **1. PAYMENT GATEWAYS SETUP**

### **Paystack Integration**

#### **Backend Setup (Laravel)**

1. **Install Paystack Package**
```bash
cd Bluntx/oneshot-backend
composer require unicodeveloper/laravel-paystack
```

2. **Publish Configuration**
```bash
php artisan vendor:publish --provider="Unicodeveloper\Paystack\PaystackServiceProvider"
```

3. **Environment Variables (.env)**
```env
PAYSTACK_PUBLIC_KEY=pk_test_your_public_key_here
PAYSTACK_SECRET_KEY=sk_test_your_secret_key_here
PAYSTACK_PAYMENT_URL=https://api.paystack.co
```

4. **Create Paystack Service**
```php
// app/Services/PaystackService.php
<?php

namespace App\Services;

use Unicodeveloper\Paystack\Facades\Paystack;

class PaystackService
{
    public function initializePayment($data)
    {
        $paymentData = [
            'amount' => $data['amount'] * 100, // Convert to kobo
            'email' => $data['email'],
            'reference' => $data['reference'],
            'callback_url' => $data['callback_url'],
            'metadata' => $data['metadata'] ?? []
        ];

        return Paystack::getAuthorizationUrl($paymentData);
    }

    public function verifyPayment($reference)
    {
        return Paystack::getPaymentData($reference);
    }

    public function createTransferRecipient($data)
    {
        return Paystack::createTransferRecipient($data);
    }

    public function initiateTransfer($data)
    {
        return Paystack::initiateTransfer($data);
    }
}
```

#### **Frontend Integration**

1. **Update PaymentProcessor Component**
```typescript
// src/components/payment/PaymentProcessor.tsx
const handlePaystackPayment = async () => {
  const response = await apiService.post('/payment/paystack/initialize', {
    amount: amount,
    email: customerDetails.email,
    reference: generateReference(),
    callback_url: `${window.location.origin}/payment/callback`
  });

  if (response.data?.authorization_url) {
    window.location.href = response.data.authorization_url;
  }
};
```

### **Flutterwave Integration**

#### **Backend Setup**

1. **Install Flutterwave Package**
```bash
composer require flutterwavedev/flutterwave-laravel
```

2. **Environment Variables**
```env
FLUTTERWAVE_PUBLIC_KEY=FLWPUBK_TEST_your_public_key
FLUTTERWAVE_SECRET_KEY=FLWSECK_TEST_your_secret_key
FLUTTERWAVE_ENCRYPTION_KEY=your_encryption_key
```

3. **Create Flutterwave Service**
```php
// app/Services/FlutterwaveService.php
<?php

namespace App\Services;

use Flutterwave\Flutterwave;

class FlutterwaveService
{
    public function initializePayment($data)
    {
        $flutterwave = new Flutterwave();
        
        $paymentData = [
            'tx_ref' => $data['reference'],
            'amount' => $data['amount'],
            'currency' => 'NGN',
            'redirect_url' => $data['callback_url'],
            'customer' => [
                'email' => $data['email'],
                'name' => $data['name'],
                'phone' => $data['phone']
            ],
            'customizations' => [
                'title' => 'ONESHOT Payment',
                'description' => $data['description']
            ]
        ];

        return $flutterwave->payments->initialize($paymentData);
    }

    public function verifyPayment($transactionId)
    {
        $flutterwave = new Flutterwave();
        return $flutterwave->transactions->verify($transactionId);
    }
}
```

### **Monnify Integration**

#### **Backend Setup**

1. **Create Monnify Service**
```php
// app/Services/MonnifyService.php
<?php

namespace App\Services;

class MonnifyService
{
    private $apiKey;
    private $secretKey;
    private $baseUrl;

    public function __construct()
    {
        $this->apiKey = config('services.monnify.api_key');
        $this->secretKey = config('services.monnify.secret_key');
        $this->baseUrl = config('services.monnify.base_url');
    }

    public function initializePayment($data)
    {
        $payload = [
            'amount' => $data['amount'],
            'customerName' => $data['customer_name'],
            'customerEmail' => $data['customer_email'],
            'paymentReference' => $data['reference'],
            'paymentDescription' => $data['description'],
            'currencyCode' => 'NGN',
            'contractCode' => config('services.monnify.contract_code'),
            'redirectUrl' => $data['callback_url']
        ];

        $response = $this->makeRequest('POST', '/api/v1/merchant/transactions/init-transaction', $payload);
        return $response;
    }

    public function verifyPayment($transactionReference)
    {
        $response = $this->makeRequest('GET', "/api/v2/transactions/$transactionReference");
        return $response;
    }

    private function makeRequest($method, $endpoint, $data = null)
    {
        $url = $this->baseUrl . $endpoint;
        $headers = [
            'Authorization' => 'Bearer ' . $this->getAccessToken(),
            'Content-Type' => 'application/json'
        ];

        $ch = curl_init();
        curl_setopt($ch, CURLOPT_URL, $url);
        curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
        curl_setopt($ch, CURLOPT_HTTPHEADER, $headers);

        if ($method === 'POST' && $data) {
            curl_setopt($ch, CURLOPT_POST, true);
            curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($data));
        }

        $response = curl_exec($ch);
        curl_close($ch);

        return json_decode($response, true);
    }

    private function getAccessToken()
    {
        // Implement token generation logic
        $credentials = base64_encode($this->apiKey . ':' . $this->secretKey);
        
        $ch = curl_init();
        curl_setopt($ch, CURLOPT_URL, $this->baseUrl . '/api/v1/auth/login');
        curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
        curl_setopt($ch, CURLOPT_POST, true);
        curl_setopt($ch, CURLOPT_HTTPHEADER, [
            'Authorization' => 'Basic ' . $credentials,
            'Content-Type' => 'application/json'
        ]);

        $response = curl_exec($ch);
        curl_close($ch);

        $data = json_decode($response, true);
        return $data['responseBody']['accessToken'] ?? null;
    }
}
```

---

## 🌐 **2. WEBSOCKET SERVER SETUP**

### **Laravel WebSocket Server**

1. **Install Laravel WebSocket Package**
```bash
composer require beyondcode/laravel-websockets
```

2. **Publish Configuration**
```bash
php artisan vendor:publish --provider="BeyondCode\LaravelWebSockets\WebSocketsServiceProvider" --tag="migrations"
php artisan vendor:publish --provider="BeyondCode\LaravelWebSockets\WebSocketsServiceProvider" --tag="config"
```

3. **Run Migrations**
```bash
php artisan migrate
```

4. **Environment Variables**
```env
PUSHER_APP_ID=oneshot-app
PUSHER_APP_KEY=oneshot-key
PUSHER_APP_SECRET=oneshot-secret
PUSHER_APP_CLUSTER=mt1

WEBSOCKETS_SSL_LOCAL_CERT=
WEBSOCKETS_SSL_LOCAL_PK=
WEBSOCKETS_SSL_PASSPHRASE=
```

5. **Create WebSocket Events**
```php
// app/Events/UserLocationUpdated.php
<?php

namespace App\Events;

use Illuminate\Broadcasting\Channel;
use Illuminate\Broadcasting\InteractsWithSockets;
use Illuminate\Broadcasting\PresenceChannel;
use Illuminate\Broadcasting\PrivateChannel;
use Illuminate\Contracts\Broadcasting\ShouldBroadcast;
use Illuminate\Foundation\Events\Dispatchable;
use Illuminate\Queue\SerializesModels;

class UserLocationUpdated implements ShouldBroadcast
{
    use Dispatchable, InteractsWithSockets, SerializesModels;

    public $userId;
    public $latitude;
    public $longitude;
    public $accuracy;

    public function __construct($userId, $latitude, $longitude, $accuracy)
    {
        $this->userId = $userId;
        $this->latitude = $latitude;
        $this->longitude = $longitude;
        $this->accuracy = $accuracy;
    }

    public function broadcastOn()
    {
        return new Channel('location-updates');
    }

    public function broadcastAs()
    {
        return 'location.updated';
    }
}
```

6. **Create WebSocket Controller**
```php
// app/Http/Controllers/WebSocketController.php
<?php

namespace App\Http\Controllers;

use App\Events\UserLocationUpdated;
use App\Events\ChatMessageSent;
use App\Events\NotificationSent;
use Illuminate\Http\Request;

class WebSocketController extends Controller
{
    public function updateLocation(Request $request)
    {
        $request->validate([
            'latitude' => 'required|numeric',
            'longitude' => 'required|numeric',
            'accuracy' => 'nullable|numeric'
        ]);

        $user = auth()->user();
        
        // Update user location in database
        $user->update([
            'latitude' => $request->latitude,
            'longitude' => $request->longitude,
            'last_location_update' => now()
        ]);

        // Broadcast location update
        broadcast(new UserLocationUpdated(
            $user->id,
            $request->latitude,
            $request->longitude,
            $request->accuracy
        ));

        return response()->json(['success' => true]);
    }

    public function sendChatMessage(Request $request)
    {
        $request->validate([
            'recipient_id' => 'required|exists:users,id',
            'message' => 'required|string|max:1000'
        ]);

        $user = auth()->user();
        
        // Save message to database
        $message = $user->sentMessages()->create([
            'recipient_id' => $request->recipient_id,
            'message' => $request->message,
            'message_type' => 'text'
        ]);

        // Broadcast message
        broadcast(new ChatMessageSent($message));

        return response()->json(['success' => true, 'message' => $message]);
    }
}
```

7. **Start WebSocket Server**
```bash
php artisan websockets:serve
```

---

## 📱 **3. SMS SERVICE SETUP**

### **Twilio SMS Integration**

1. **Install Twilio Package**
```bash
composer require twilio/sdk
```

2. **Environment Variables**
```env
TWILIO_SID=your_twilio_account_sid
TWILIO_AUTH_TOKEN=your_twilio_auth_token
TWILIO_PHONE_NUMBER=+1234567890
```

3. **Create SMS Service**
```php
// app/Services/SmsService.php
<?php

namespace App\Services;

use Twilio\Rest\Client;

class SmsService
{
    private $client;
    private $from;

    public function __construct()
    {
        $this->client = new Client(
            config('services.twilio.sid'),
            config('services.twilio.auth_token')
        );
        $this->from = config('services.twilio.phone_number');
    }

    public function sendOtp($phoneNumber, $otp)
    {
        $message = "Your ONESHOT verification code is: {$otp}. Valid for 5 minutes.";
        
        try {
            $message = $this->client->messages->create(
                $phoneNumber,
                [
                    'from' => $this->from,
                    'body' => $message
                ]
            );

            return [
                'success' => true,
                'message_id' => $message->sid
            ];
        } catch (\Exception $e) {
            return [
                'success' => false,
                'error' => $e->getMessage()
            ];
        }
    }

    public function sendNotification($phoneNumber, $message)
    {
        try {
            $message = $this->client->messages->create(
                $phoneNumber,
                [
                    'from' => $this->from,
                    'body' => $message
                ]
            );

            return [
                'success' => true,
                'message_id' => $message->sid
            ];
        } catch (\Exception $e) {
            return [
                'success' => false,
                'error' => $e->getMessage()
            ];
        }
    }
}
```

### **Alternative: Termii SMS Service**

1. **Create Termii Service**
```php
// app/Services/TermiiService.php
<?php

namespace App\Services;

class TermiiService
{
    private $apiKey;
    private $baseUrl;

    public function __construct()
    {
        $this->apiKey = config('services.termii.api_key');
        $this->baseUrl = 'https://api.ng.termii.com';
    }

    public function sendOtp($phoneNumber, $otp)
    {
        $data = [
            'to' => $phoneNumber,
            'from' => 'ONESHOT',
            'sms' => "Your ONESHOT verification code is: {$otp}. Valid for 5 minutes.",
            'type' => 'plain',
            'channel' => 'generic'
        ];

        return $this->makeRequest('POST', '/api/sms/send', $data);
    }

    private function makeRequest($method, $endpoint, $data = null)
    {
        $url = $this->baseUrl . $endpoint;
        $headers = [
            'Content-Type: application/json',
            'Authorization: Bearer ' . $this->apiKey
        ];

        $ch = curl_init();
        curl_setopt($ch, CURLOPT_URL, $url);
        curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
        curl_setopt($ch, CURLOPT_HTTPHEADER, $headers);

        if ($method === 'POST' && $data) {
            curl_setopt($ch, CURLOPT_POST, true);
            curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($data));
        }

        $response = curl_exec($ch);
        curl_close($ch);

        return json_decode($response, true);
    }
}
```

---

## ⚙️ **4. CONFIGURATION FILES**

### **Laravel Config Files**

1. **config/services.php**
```php
<?php

return [
    'paystack' => [
        'public_key' => env('PAYSTACK_PUBLIC_KEY'),
        'secret_key' => env('PAYSTACK_SECRET_KEY'),
        'payment_url' => env('PAYSTACK_PAYMENT_URL', 'https://api.paystack.co'),
    ],

    'flutterwave' => [
        'public_key' => env('FLUTTERWAVE_PUBLIC_KEY'),
        'secret_key' => env('FLUTTERWAVE_SECRET_KEY'),
        'encryption_key' => env('FLUTTERWAVE_ENCRYPTION_KEY'),
    ],

    'monnify' => [
        'api_key' => env('MONNIFY_API_KEY'),
        'secret_key' => env('MONNIFY_SECRET_KEY'),
        'contract_code' => env('MONNIFY_CONTRACT_CODE'),
        'base_url' => env('MONNIFY_BASE_URL', 'https://sandbox.monnify.com'),
    ],

    'twilio' => [
        'sid' => env('TWILIO_SID'),
        'auth_token' => env('TWILIO_AUTH_TOKEN'),
        'phone_number' => env('TWILIO_PHONE_NUMBER'),
    ],

    'termii' => [
        'api_key' => env('TERMII_API_KEY'),
    ],
];
```

2. **config/websockets.php**
```php
<?php

return [
    'apps' => [
        [
            'id' => env('PUSHER_APP_ID', 'oneshot-app'),
            'name' => env('APP_NAME', 'ONESHOT'),
            'key' => env('PUSHER_APP_KEY', 'oneshot-key'),
            'secret' => env('PUSHER_APP_SECRET', 'oneshot-secret'),
            'path' => env('PUSHER_APP_PATH'),
            'capacity' => null,
            'enable_client_messages' => true,
            'enable_statistics' => true,
        ],
    ],
];
```

---

## 🚀 **5. DEPLOYMENT STEPS**

### **Step 1: Set up Payment Gateways**
1. Create accounts with Paystack, Flutterwave, and Monnify
2. Get API keys and configure environment variables
3. Test payment flows in sandbox mode

### **Step 2: Set up WebSocket Server**
1. Install and configure Laravel WebSocket
2. Set up SSL certificates for production
3. Configure load balancer for WebSocket connections

### **Step 3: Set up SMS Service**
1. Create account with Twilio or Termii
2. Get API credentials
3. Test OTP sending functionality

### **Step 4: Update Frontend**
1. Update API endpoints to use real services
2. Remove mock data implementations
3. Test all integrations

---

## 🧪 **6. TESTING**

### **Payment Testing**
```bash
# Test Paystack
curl -X POST http://localhost:8000/api/payment/paystack/initialize \
  -H "Content-Type: application/json" \
  -d '{"amount": 1000, "email": "test@example.com"}'

# Test Flutterwave
curl -X POST http://localhost:8000/api/payment/flutterwave/initialize \
  -H "Content-Type: application/json" \
  -d '{"amount": 1000, "email": "test@example.com"}'
```

### **WebSocket Testing**
```bash
# Start WebSocket server
php artisan websockets:serve

# Test in browser console
const ws = new WebSocket('ws://localhost:6001');
ws.onopen = () => console.log('Connected');
ws.onmessage = (event) => console.log('Message:', event.data);
```

### **SMS Testing**
```bash
# Test SMS service
php artisan tinker
>>> app(App\Services\SmsService::class)->sendOtp('+2348123456789', '123456');
```

---

## 📝 **7. ENVIRONMENT VARIABLES TEMPLATE**

Create a `.env.example` file:

```env
# Payment Gateways
PAYSTACK_PUBLIC_KEY=pk_test_your_public_key_here
PAYSTACK_SECRET_KEY=sk_test_your_secret_key_here
PAYSTACK_PAYMENT_URL=https://api.paystack.co

FLUTTERWAVE_PUBLIC_KEY=FLWPUBK_TEST_your_public_key
FLUTTERWAVE_SECRET_KEY=FLWSECK_TEST_your_secret_key
FLUTTERWAVE_ENCRYPTION_KEY=your_encryption_key

MONNIFY_API_KEY=your_monnify_api_key
MONNIFY_SECRET_KEY=your_monnify_secret_key
MONNIFY_CONTRACT_CODE=your_contract_code
MONNIFY_BASE_URL=https://sandbox.monnify.com

# WebSocket
PUSHER_APP_ID=oneshot-app
PUSHER_APP_KEY=oneshot-key
PUSHER_APP_SECRET=oneshot-secret
PUSHER_APP_CLUSTER=mt1

# SMS Service
TWILIO_SID=your_twilio_account_sid
TWILIO_AUTH_TOKEN=your_twilio_auth_token
TWILIO_PHONE_NUMBER=+1234567890

TERMII_API_KEY=your_termii_api_key
```

---

## 🎯 **NEXT STEPS**

1. **Choose your preferred services** (Paystack vs Flutterwave, Twilio vs Termii)
2. **Set up development accounts** with each service
3. **Configure environment variables** in your `.env` file
4. **Test each integration** in sandbox mode
5. **Deploy to production** with live API keys

Your ONESHOT application will be fully functional with real external services! 🚀
