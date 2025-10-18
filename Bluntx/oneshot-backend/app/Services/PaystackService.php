<?php

namespace App\Services;

use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class PaystackService
{
    private $secretKey;
    private $publicKey;
    private $baseUrl;

    public function __construct()
    {
        $this->secretKey = config('services.paystack.secret_key');
        $this->publicKey = config('services.paystack.public_key');
        $this->baseUrl = config('services.paystack.payment_url', 'https://api.paystack.co');
    }

    /**
     * Initialize payment with Paystack
     */
    public function initializePayment($data)
    {
        try {
            $payload = [
                'amount' => $data['amount'] * 100, // Convert to kobo
                'email' => $data['email'],
                'reference' => $data['reference'],
                'callback_url' => $data['callback_url'],
                'metadata' => $data['metadata'] ?? [],
                'currency' => 'NGN'
            ];

            $response = Http::withHeaders([
                'Authorization' => 'Bearer ' . $this->secretKey,
                'Content-Type' => 'application/json'
            ])->post($this->baseUrl . '/transaction/initialize', $payload);

            if ($response->successful()) {
                $data = $response->json();
                return [
                    'success' => true,
                    'authorization_url' => $data['data']['authorization_url'],
                    'access_code' => $data['data']['access_code'],
                    'reference' => $data['data']['reference']
                ];
            }

            return [
                'success' => false,
                'message' => $response->json()['message'] ?? 'Payment initialization failed'
            ];

        } catch (\Exception $e) {
            Log::error('Paystack payment initialization failed: ' . $e->getMessage());
            return [
                'success' => false,
                'message' => 'Payment initialization failed'
            ];
        }
    }

    /**
     * Verify payment with Paystack
     */
    public function verifyPayment($reference)
    {
        try {
            $response = Http::withHeaders([
                'Authorization' => 'Bearer ' . $this->secretKey,
                'Content-Type' => 'application/json'
            ])->get($this->baseUrl . '/transaction/verify/' . $reference);

            if ($response->successful()) {
                $data = $response->json();
                $transaction = $data['data'];

                return [
                    'success' => true,
                    'status' => $transaction['status'],
                    'amount' => $transaction['amount'] / 100, // Convert from kobo
                    'currency' => $transaction['currency'],
                    'reference' => $transaction['reference'],
                    'gateway_response' => $transaction['gateway_response'],
                    'paid_at' => $transaction['paid_at'],
                    'customer' => $transaction['customer'],
                    'metadata' => $transaction['metadata']
                ];
            }

            return [
                'success' => false,
                'message' => $response->json()['message'] ?? 'Payment verification failed'
            ];

        } catch (\Exception $e) {
            Log::error('Paystack payment verification failed: ' . $e->getMessage());
            return [
                'success' => false,
                'message' => 'Payment verification failed'
            ];
        }
    }

    /**
     * Create transfer recipient
     */
    public function createTransferRecipient($data)
    {
        try {
            $payload = [
                'type' => 'nuban',
                'name' => $data['name'],
                'account_number' => $data['account_number'],
                'bank_code' => $data['bank_code'],
                'currency' => 'NGN'
            ];

            $response = Http::withHeaders([
                'Authorization' => 'Bearer ' . $this->secretKey,
                'Content-Type' => 'application/json'
            ])->post($this->baseUrl . '/transferrecipient', $payload);

            if ($response->successful()) {
                $data = $response->json();
                return [
                    'success' => true,
                    'recipient_code' => $data['data']['recipient_code'],
                    'details' => $data['data']['details']
                ];
            }

            return [
                'success' => false,
                'message' => $response->json()['message'] ?? 'Transfer recipient creation failed'
            ];

        } catch (\Exception $e) {
            Log::error('Paystack transfer recipient creation failed: ' . $e->getMessage());
            return [
                'success' => false,
                'message' => 'Transfer recipient creation failed'
            ];
        }
    }

    /**
     * Initiate transfer
     */
    public function initiateTransfer($data)
    {
        try {
            $payload = [
                'source' => 'balance',
                'amount' => $data['amount'] * 100, // Convert to kobo
                'recipient' => $data['recipient_code'],
                'reason' => $data['reason'] ?? 'Withdrawal',
                'reference' => $data['reference']
            ];

            $response = Http::withHeaders([
                'Authorization' => 'Bearer ' . $this->secretKey,
                'Content-Type' => 'application/json'
            ])->post($this->baseUrl . '/transfer', $payload);

            if ($response->successful()) {
                $data = $response->json();
                return [
                    'success' => true,
                    'transfer_code' => $data['data']['transfer_code'],
                    'status' => $data['data']['status'],
                    'reference' => $data['data']['reference']
                ];
            }

            return [
                'success' => false,
                'message' => $response->json()['message'] ?? 'Transfer initiation failed'
            ];

        } catch (\Exception $e) {
            Log::error('Paystack transfer initiation failed: ' . $e->getMessage());
            return [
                'success' => false,
                'message' => 'Transfer initiation failed'
            ];
        }
    }

    /**
     * Get banks list
     */
    public function getBanks()
    {
        try {
            $response = Http::withHeaders([
                'Authorization' => 'Bearer ' . $this->secretKey,
                'Content-Type' => 'application/json'
            ])->get($this->baseUrl . '/bank?country=nigeria');

            if ($response->successful()) {
                $data = $response->json();
                return [
                    'success' => true,
                    'banks' => $data['data']
                ];
            }

            return [
                'success' => false,
                'message' => 'Failed to fetch banks'
            ];

        } catch (\Exception $e) {
            Log::error('Paystack banks fetch failed: ' . $e->getMessage());
            return [
                'success' => false,
                'message' => 'Failed to fetch banks'
            ];
        }
    }

    /**
     * Resolve account number
     */
    public function resolveAccountNumber($accountNumber, $bankCode)
    {
        try {
            $response = Http::withHeaders([
                'Authorization' => 'Bearer ' . $this->secretKey,
                'Content-Type' => 'application/json'
            ])->get($this->baseUrl . '/bank/resolve?account_number=' . $accountNumber . '&bank_code=' . $bankCode);

            if ($response->successful()) {
                $data = $response->json();
                return [
                    'success' => true,
                    'account_name' => $data['data']['account_name'],
                    'account_number' => $data['data']['account_number'],
                    'bank_id' => $data['data']['bank_id']
                ];
            }

            return [
                'success' => false,
                'message' => $response->json()['message'] ?? 'Account resolution failed'
            ];

        } catch (\Exception $e) {
            Log::error('Paystack account resolution failed: ' . $e->getMessage());
            return [
                'success' => false,
                'message' => 'Account resolution failed'
            ];
        }
    }
}
