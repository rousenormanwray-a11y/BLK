<?php

namespace App\Services;

use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class SmsService
{
    private $provider;
    private $config;

    public function __construct()
    {
        $this->provider = config('services.sms.default_provider', 'twilio');
        $this->config = config('services.sms.providers.' . $this->provider);
    }

    /**
     * Send OTP to phone number
     */
    public function sendOtp($phoneNumber, $otp, $expiryMinutes = 5)
    {
        $message = "Your ONESHOT verification code is: {$otp}. Valid for {$expiryMinutes} minutes. Do not share this code with anyone.";
        
        return $this->sendSms($phoneNumber, $message);
    }

    /**
     * Send SMS message
     */
    public function sendSms($phoneNumber, $message)
    {
        switch ($this->provider) {
            case 'twilio':
                return $this->sendViaTwilio($phoneNumber, $message);
            case 'termii':
                return $this->sendViaTermii($phoneNumber, $message);
            case 'africastalking':
                return $this->sendViaAfricasTalking($phoneNumber, $message);
            default:
                return [
                    'success' => false,
                    'message' => 'SMS provider not configured'
                ];
        }
    }

    /**
     * Send SMS via Twilio
     */
    private function sendViaTwilio($phoneNumber, $message)
    {
        try {
            $response = Http::withBasicAuth(
                $this->config['account_sid'],
                $this->config['auth_token']
            )->asForm()->post('https://api.twilio.com/2010-04-01/Accounts/' . $this->config['account_sid'] . '/Messages.json', [
                'From' => $this->config['phone_number'],
                'To' => $phoneNumber,
                'Body' => $message
            ]);

            if ($response->successful()) {
                $data = $response->json();
                return [
                    'success' => true,
                    'message_id' => $data['sid'],
                    'status' => $data['status'],
                    'provider' => 'twilio'
                ];
            }

            return [
                'success' => false,
                'message' => $response->json()['message'] ?? 'SMS sending failed',
                'provider' => 'twilio'
            ];

        } catch (\Exception $e) {
            Log::error('Twilio SMS sending failed: ' . $e->getMessage());
            return [
                'success' => false,
                'message' => 'SMS sending failed',
                'provider' => 'twilio'
            ];
        }
    }

    /**
     * Send SMS via Termii
     */
    private function sendViaTermii($phoneNumber, $message)
    {
        try {
            $payload = [
                'to' => $phoneNumber,
                'from' => $this->config['sender_id'] ?? 'ONESHOT',
                'sms' => $message,
                'type' => 'plain',
                'channel' => 'generic'
            ];

            $response = Http::withHeaders([
                'Content-Type' => 'application/json'
            ])->post('https://api.ng.termii.com/api/sms/send', $payload);

            if ($response->successful()) {
                $data = $response->json();
                return [
                    'success' => true,
                    'message_id' => $data['messageId'] ?? null,
                    'status' => 'sent',
                    'provider' => 'termii'
                ];
            }

            return [
                'success' => false,
                'message' => $response->json()['message'] ?? 'SMS sending failed',
                'provider' => 'termii'
            ];

        } catch (\Exception $e) {
            Log::error('Termii SMS sending failed: ' . $e->getMessage());
            return [
                'success' => false,
                'message' => 'SMS sending failed',
                'provider' => 'termii'
            ];
        }
    }

    /**
     * Send SMS via Africa's Talking
     */
    private function sendViaAfricasTalking($phoneNumber, $message)
    {
        try {
            $payload = [
                'username' => $this->config['username'],
                'to' => $phoneNumber,
                'message' => $message,
                'from' => $this->config['sender_id'] ?? 'ONESHOT'
            ];

            $response = Http::withHeaders([
                'apiKey' => $this->config['api_key'],
                'Content-Type' => 'application/x-www-form-urlencoded'
            ])->asForm()->post('https://api.africastalking.com/version1/messaging', $payload);

            if ($response->successful()) {
                $data = $response->json();
                return [
                    'success' => true,
                    'message_id' => $data['SMSMessageData']['Recipients'][0]['messageId'] ?? null,
                    'status' => 'sent',
                    'provider' => 'africastalking'
                ];
            }

            return [
                'success' => false,
                'message' => 'SMS sending failed',
                'provider' => 'africastalking'
            ];

        } catch (\Exception $e) {
            Log::error('Africa\'s Talking SMS sending failed: ' . $e->getMessage());
            return [
                'success' => false,
                'message' => 'SMS sending failed',
                'provider' => 'africastalking'
            ];
        }
    }

    /**
     * Send bulk SMS
     */
    public function sendBulkSms($phoneNumbers, $message)
    {
        $results = [];
        
        foreach ($phoneNumbers as $phoneNumber) {
            $result = $this->sendSms($phoneNumber, $message);
            $results[] = [
                'phone_number' => $phoneNumber,
                'result' => $result
            ];
        }

        return $results;
    }

    /**
     * Send notification SMS
     */
    public function sendNotification($phoneNumber, $title, $message)
    {
        $formattedMessage = "ONESHOT Notification\n{$title}\n\n{$message}\n\nReply STOP to opt out.";
        
        return $this->sendSms($phoneNumber, $formattedMessage);
    }

    /**
     * Send challenge notification
     */
    public function sendChallengeNotification($phoneNumber, $challengerName, $amount)
    {
        $message = "You have a new challenge from {$challengerName} for ₦" . number_format($amount) . ". Open ONESHOT app to accept or decline.";
        
        return $this->sendSms($phoneNumber, $message);
    }

    /**
     * Send tournament notification
     */
    public function sendTournamentNotification($phoneNumber, $tournamentName, $message)
    {
        $formattedMessage = "Tournament Update: {$tournamentName}\n\n{$message}\n\nGood luck!";
        
        return $this->sendSms($phoneNumber, $formattedMessage);
    }

    /**
     * Send payment notification
     */
    public function sendPaymentNotification($phoneNumber, $amount, $type, $status)
    {
        $statusText = $status === 'success' ? 'successful' : 'failed';
        $message = "Your {$type} of ₦" . number_format($amount) . " was {$statusText}. Check your ONESHOT wallet for details.";
        
        return $this->sendSms($phoneNumber, $message);
    }

    /**
     * Validate phone number format
     */
    public function validatePhoneNumber($phoneNumber)
    {
        // Remove any non-digit characters
        $cleaned = preg_replace('/[^0-9]/', '', $phoneNumber);
        
        // Check if it's a valid Nigerian phone number
        if (preg_match('/^234[0-9]{10}$/', $cleaned)) {
            return $cleaned;
        }
        
        // Check if it's a local format (080, 081, etc.)
        if (preg_match('/^0[0-9]{10}$/', $cleaned)) {
            return '234' . substr($cleaned, 1);
        }
        
        return false;
    }

    /**
     * Format phone number for international use
     */
    public function formatPhoneNumber($phoneNumber)
    {
        $validated = $this->validatePhoneNumber($phoneNumber);
        
        if ($validated) {
            return '+' . $validated;
        }
        
        return false;
    }

    /**
     * Get SMS delivery status
     */
    public function getDeliveryStatus($messageId)
    {
        switch ($this->provider) {
            case 'twilio':
                return $this->getTwilioDeliveryStatus($messageId);
            case 'termii':
                return $this->getTermiiDeliveryStatus($messageId);
            default:
                return [
                    'success' => false,
                    'message' => 'Delivery status not supported for this provider'
                ];
        }
    }

    /**
     * Get Twilio delivery status
     */
    private function getTwilioDeliveryStatus($messageId)
    {
        try {
            $response = Http::withBasicAuth(
                $this->config['account_sid'],
                $this->config['auth_token']
            )->get('https://api.twilio.com/2010-04-01/Accounts/' . $this->config['account_sid'] . '/Messages/' . $messageId . '.json');

            if ($response->successful()) {
                $data = $response->json();
                return [
                    'success' => true,
                    'status' => $data['status'],
                    'delivered_at' => $data['date_sent']
                ];
            }

            return [
                'success' => false,
                'message' => 'Failed to get delivery status'
            ];

        } catch (\Exception $e) {
            Log::error('Twilio delivery status check failed: ' . $e->getMessage());
            return [
                'success' => false,
                'message' => 'Failed to get delivery status'
            ];
        }
    }

    /**
     * Get Termii delivery status
     */
    private function getTermiiDeliveryStatus($messageId)
    {
        try {
            $response = Http::withHeaders([
                'Content-Type' => 'application/json'
            ])->get('https://api.ng.termii.com/api/sms/inbox?message_id=' . $messageId);

            if ($response->successful()) {
                $data = $response->json();
                return [
                    'success' => true,
                    'status' => $data['status'] ?? 'unknown',
                    'delivered_at' => $data['delivered_at'] ?? null
                ];
            }

            return [
                'success' => false,
                'message' => 'Failed to get delivery status'
            ];

        } catch (\Exception $e) {
            Log::error('Termii delivery status check failed: ' . $e->getMessage());
            return [
                'success' => false,
                'message' => 'Failed to get delivery status'
            ];
        }
    }
}
