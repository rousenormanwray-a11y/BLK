<?php

namespace App\Services;

use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class FlutterwaveService
{
    private $publicKey;
    private $secretKey;
    private $encryptionKey;
    private $baseUrl;

    public function __construct()
    {
        $this->publicKey = config('services.flutterwave.public_key');
        $this->secretKey = config('services.flutterwave.secret_key');
        $this->encryptionKey = config('services.flutterwave.encryption_key');
        $this->baseUrl = 'https://api.flutterwave.com/v3';
    }

    /**
     * Initialize payment with Flutterwave
     */
    public function initializePayment($data)
    {
        try {
            $payload = [
                'tx_ref' => $data['reference'],
                'amount' => $data['amount'],
                'currency' => 'NGN',
                'redirect_url' => $data['callback_url'],
                'payment_options' => 'card,mobilemoney,ussd',
                'customer' => [
                    'email' => $data['email'],
                    'name' => $data['name'] ?? 'Customer',
                    'phone_number' => $data['phone'] ?? null
                ],
                'customizations' => [
                    'title' => 'ONESHOT Payment',
                    'description' => $data['description'] ?? 'Payment for ONESHOT services',
                    'logo' => asset('images/oneshot-logo.png')
                ],
                'meta' => $data['metadata'] ?? []
            ];

            $response = Http::withHeaders([
                'Authorization' => 'Bearer ' . $this->secretKey,
                'Content-Type' => 'application/json'
            ])->post($this->baseUrl . '/payments', $payload);

            if ($response->successful()) {
                $data = $response->json();
                return [
                    'success' => true,
                    'payment_url' => $data['data']['link'],
                    'reference' => $data['data']['tx_ref'],
                    'status' => $data['data']['status']
                ];
            }

            return [
                'success' => false,
                'message' => $response->json()['message'] ?? 'Payment initialization failed'
            ];

        } catch (\Exception $e) {
            Log::error('Flutterwave payment initialization failed: ' . $e->getMessage());
            return [
                'success' => false,
                'message' => 'Payment initialization failed'
            ];
        }
    }

    /**
     * Verify payment with Flutterwave
     */
    public function verifyPayment($transactionId)
    {
        try {
            $response = Http::withHeaders([
                'Authorization' => 'Bearer ' . $this->secretKey,
                'Content-Type' => 'application/json'
            ])->get($this->baseUrl . '/transactions/' . $transactionId . '/verify');

            if ($response->successful()) {
                $data = $response->json();
                $transaction = $data['data'];

                return [
                    'success' => true,
                    'status' => $transaction['status'],
                    'amount' => $transaction['amount'],
                    'currency' => $transaction['currency'],
                    'reference' => $transaction['tx_ref'],
                    'transaction_id' => $transaction['id'],
                    'gateway_response' => $transaction['processor_response'],
                    'paid_at' => $transaction['created_at'],
                    'customer' => $transaction['customer'],
                    'meta' => $transaction['meta']
                ];
            }

            return [
                'success' => false,
                'message' => $response->json()['message'] ?? 'Payment verification failed'
            ];

        } catch (\Exception $e) {
            Log::error('Flutterwave payment verification failed: ' . $e->getMessage());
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
                'account_bank' => $data['bank_code'],
                'account_number' => $data['account_number'],
                'amount' => $data['amount'],
                'narration' => $data['narration'] ?? 'Transfer',
                'currency' => 'NGN',
                'reference' => $data['reference'],
                'beneficiary_name' => $data['beneficiary_name']
            ];

            $response = Http::withHeaders([
                'Authorization' => 'Bearer ' . $this->secretKey,
                'Content-Type' => 'application/json'
            ])->post($this->baseUrl . '/transfers', $payload);

            if ($response->successful()) {
                $data = $response->json();
                return [
                    'success' => true,
                    'transfer_id' => $data['data']['id'],
                    'status' => $data['data']['status'],
                    'reference' => $data['data']['reference']
                ];
            }

            return [
                'success' => false,
                'message' => $response->json()['message'] ?? 'Transfer creation failed'
            ];

        } catch (\Exception $e) {
            Log::error('Flutterwave transfer creation failed: ' . $e->getMessage());
            return [
                'success' => false,
                'message' => 'Transfer creation failed'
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
            ])->get($this->baseUrl . '/banks/NG');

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
            Log::error('Flutterwave banks fetch failed: ' . $e->getMessage());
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
            $payload = [
                'account_number' => $accountNumber,
                'account_bank' => $bankCode
            ];

            $response = Http::withHeaders([
                'Authorization' => 'Bearer ' . $this->secretKey,
                'Content-Type' => 'application/json'
            ])->post($this->baseUrl . '/accounts/resolve', $payload);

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
            Log::error('Flutterwave account resolution failed: ' . $e->getMessage());
            return [
                'success' => false,
                'message' => 'Account resolution failed'
            ];
        }
    }

    /**
     * Get transaction fees
     */
    public function getTransactionFees($amount, $currency = 'NGN')
    {
        try {
            $response = Http::withHeaders([
                'Authorization' => 'Bearer ' . $this->secretKey,
                'Content-Type' => 'application/json'
            ])->get($this->baseUrl . '/transactions/fee?amount=' . $amount . '&currency=' . $currency);

            if ($response->successful()) {
                $data = $response->json();
                return [
                    'success' => true,
                    'fee' => $data['data']['fee'],
                    'currency' => $data['data']['currency']
                ];
            }

            return [
                'success' => false,
                'message' => 'Failed to fetch transaction fees'
            ];

        } catch (\Exception $e) {
            Log::error('Flutterwave transaction fees fetch failed: ' . $e->getMessage());
            return [
                'success' => false,
                'message' => 'Failed to fetch transaction fees'
            ];
        }
    }

    /**
     * Refund transaction
     */
    public function refundTransaction($transactionId, $amount = null)
    {
        try {
            $payload = [
                'id' => $transactionId
            ];

            if ($amount) {
                $payload['amount'] = $amount;
            }

            $response = Http::withHeaders([
                'Authorization' => 'Bearer ' . $this->secretKey,
                'Content-Type' => 'application/json'
            ])->post($this->baseUrl . '/transactions/' . $transactionId . '/refund', $payload);

            if ($response->successful()) {
                $data = $response->json();
                return [
                    'success' => true,
                    'refund_id' => $data['data']['id'],
                    'status' => $data['data']['status'],
                    'amount' => $data['data']['amount']
                ];
            }

            return [
                'success' => false,
                'message' => $response->json()['message'] ?? 'Refund failed'
            ];

        } catch (\Exception $e) {
            Log::error('Flutterwave refund failed: ' . $e->getMessage());
            return [
                'success' => false,
                'message' => 'Refund failed'
            ];
        }
    }
}
