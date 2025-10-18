<?php

namespace App\Http\Controllers;

use App\Services\PaystackService;
use App\Services\FlutterwaveService;
use App\Services\SmsService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Validator;

class PaymentController extends Controller
{
    protected $paystackService;
    protected $flutterwaveService;
    protected $smsService;

    public function __construct(
        PaystackService $paystackService,
        FlutterwaveService $flutterwaveService,
        SmsService $smsService
    ) {
        $this->paystackService = $paystackService;
        $this->flutterwaveService = $flutterwaveService;
        $this->smsService = $smsService;
    }

    /**
     * Initialize Paystack payment
     */
    public function initializePaystack(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'amount' => 'required|numeric|min:100',
            'email' => 'required|email',
            'callback_url' => 'required|url',
            'metadata' => 'nullable|array'
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        try {
            $user = auth()->user();
            $reference = 'PAY_' . time() . '_' . $user->id;

            $paymentData = [
                'amount' => $request->amount,
                'email' => $request->email,
                'reference' => $reference,
                'callback_url' => $request->callback_url,
                'metadata' => array_merge($request->metadata ?? [], [
                    'user_id' => $user->id,
                    'user_nickname' => $user->nickname
                ])
            ];

            $result = $this->paystackService->initializePayment($paymentData);

            if ($result['success']) {
                // Store payment record in database
                DB::table('payments')->insert([
                    'user_id' => $user->id,
                    'reference' => $reference,
                    'amount' => $request->amount,
                    'currency' => 'NGN',
                    'provider' => 'paystack',
                    'status' => 'pending',
                    'metadata' => json_encode($paymentData['metadata']),
                    'created_at' => now(),
                    'updated_at' => now()
                ]);

                return response()->json([
                    'success' => true,
                    'data' => [
                        'authorization_url' => $result['authorization_url'],
                        'reference' => $reference,
                        'access_code' => $result['access_code']
                    ]
                ]);
            }

            return response()->json([
                'success' => false,
                'message' => $result['message']
            ], 400);

        } catch (\Exception $e) {
            Log::error('Paystack payment initialization failed: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Payment initialization failed'
            ], 500);
        }
    }

    /**
     * Initialize Flutterwave payment
     */
    public function initializeFlutterwave(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'amount' => 'required|numeric|min:100',
            'email' => 'required|email',
            'name' => 'required|string|max:255',
            'phone' => 'nullable|string',
            'callback_url' => 'required|url',
            'description' => 'nullable|string',
            'metadata' => 'nullable|array'
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        try {
            $user = auth()->user();
            $reference = 'FLW_' . time() . '_' . $user->id;

            $paymentData = [
                'amount' => $request->amount,
                'email' => $request->email,
                'name' => $request->name,
                'phone' => $request->phone,
                'reference' => $reference,
                'callback_url' => $request->callback_url,
                'description' => $request->description ?? 'Payment for ONESHOT services',
                'metadata' => array_merge($request->metadata ?? [], [
                    'user_id' => $user->id,
                    'user_nickname' => $user->nickname
                ])
            ];

            $result = $this->flutterwaveService->initializePayment($paymentData);

            if ($result['success']) {
                // Store payment record in database
                DB::table('payments')->insert([
                    'user_id' => $user->id,
                    'reference' => $reference,
                    'amount' => $request->amount,
                    'currency' => 'NGN',
                    'provider' => 'flutterwave',
                    'status' => 'pending',
                    'metadata' => json_encode($paymentData['metadata']),
                    'created_at' => now(),
                    'updated_at' => now()
                ]);

                return response()->json([
                    'success' => true,
                    'data' => [
                        'payment_url' => $result['payment_url'],
                        'reference' => $reference,
                        'status' => $result['status']
                    ]
                ]);
            }

            return response()->json([
                'success' => false,
                'message' => $result['message']
            ], 400);

        } catch (\Exception $e) {
            Log::error('Flutterwave payment initialization failed: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Payment initialization failed'
            ], 500);
        }
    }

    /**
     * Verify Paystack payment
     */
    public function verifyPaystack(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'reference' => 'required|string'
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        try {
            $result = $this->paystackService->verifyPayment($request->reference);

            if ($result['success'] && $result['status'] === 'success') {
                // Update payment record
                DB::table('payments')
                    ->where('reference', $request->reference)
                    ->update([
                        'status' => 'completed',
                        'transaction_id' => $result['reference'],
                        'gateway_response' => $result['gateway_response'],
                        'paid_at' => $result['paid_at'],
                        'updated_at' => now()
                    ]);

                // Update user wallet
                $payment = DB::table('payments')->where('reference', $request->reference)->first();
                if ($payment) {
                    DB::table('wallets')
                        ->where('user_id', $payment->user_id)
                        ->increment('cash_balance', $result['amount']);

                    // Send SMS notification
                    $user = DB::table('users')->where('id', $payment->user_id)->first();
                    if ($user && $user->phone) {
                        $this->smsService->sendPaymentNotification(
                            $user->phone,
                            $result['amount'],
                            'top-up',
                            'success'
                        );
                    }
                }

                return response()->json([
                    'success' => true,
                    'data' => [
                        'status' => 'success',
                        'amount' => $result['amount'],
                        'reference' => $result['reference'],
                        'paid_at' => $result['paid_at']
                    ]
                ]);
            }

            return response()->json([
                'success' => false,
                'message' => $result['message'] ?? 'Payment verification failed'
            ], 400);

        } catch (\Exception $e) {
            Log::error('Paystack payment verification failed: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Payment verification failed'
            ], 500);
        }
    }

    /**
     * Verify Flutterwave payment
     */
    public function verifyFlutterwave(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'transaction_id' => 'required|string'
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        try {
            $result = $this->flutterwaveService->verifyPayment($request->transaction_id);

            if ($result['success'] && $result['status'] === 'successful') {
                // Update payment record
                DB::table('payments')
                    ->where('reference', $result['reference'])
                    ->update([
                        'status' => 'completed',
                        'transaction_id' => $result['transaction_id'],
                        'gateway_response' => $result['gateway_response'],
                        'paid_at' => $result['paid_at'],
                        'updated_at' => now()
                    ]);

                // Update user wallet
                $payment = DB::table('payments')->where('reference', $result['reference'])->first();
                if ($payment) {
                    DB::table('wallets')
                        ->where('user_id', $payment->user_id)
                        ->increment('cash_balance', $result['amount']);

                    // Send SMS notification
                    $user = DB::table('users')->where('id', $payment->user_id)->first();
                    if ($user && $user->phone) {
                        $this->smsService->sendPaymentNotification(
                            $user->phone,
                            $result['amount'],
                            'top-up',
                            'success'
                        );
                    }
                }

                return response()->json([
                    'success' => true,
                    'data' => [
                        'status' => 'success',
                        'amount' => $result['amount'],
                        'reference' => $result['reference'],
                        'paid_at' => $result['paid_at']
                    ]
                ]);
            }

            return response()->json([
                'success' => false,
                'message' => $result['message'] ?? 'Payment verification failed'
            ], 400);

        } catch (\Exception $e) {
            Log::error('Flutterwave payment verification failed: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Payment verification failed'
            ], 500);
        }
    }

    /**
     * Get banks list
     */
    public function getBanks(Request $request)
    {
        $provider = $request->get('provider', 'paystack');

        try {
            if ($provider === 'flutterwave') {
                $result = $this->flutterwaveService->getBanks();
            } else {
                $result = $this->paystackService->getBanks();
            }

            if ($result['success']) {
                return response()->json([
                    'success' => true,
                    'data' => [
                        'banks' => $result['banks'],
                        'provider' => $provider
                    ]
                ]);
            }

            return response()->json([
                'success' => false,
                'message' => $result['message']
            ], 400);

        } catch (\Exception $e) {
            Log::error('Banks fetch failed: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Failed to fetch banks'
            ], 500);
        }
    }

    /**
     * Resolve account number
     */
    public function resolveAccountNumber(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'account_number' => 'required|string',
            'bank_code' => 'required|string',
            'provider' => 'required|in:paystack,flutterwave'
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        try {
            if ($request->provider === 'flutterwave') {
                $result = $this->flutterwaveService->resolveAccountNumber(
                    $request->account_number,
                    $request->bank_code
                );
            } else {
                $result = $this->paystackService->resolveAccountNumber(
                    $request->account_number,
                    $request->bank_code
                );
            }

            if ($result['success']) {
                return response()->json([
                    'success' => true,
                    'data' => [
                        'account_name' => $result['account_name'],
                        'account_number' => $result['account_number'],
                        'bank_id' => $result['bank_id']
                    ]
                ]);
            }

            return response()->json([
                'success' => false,
                'message' => $result['message']
            ], 400);

        } catch (\Exception $e) {
            Log::error('Account resolution failed: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Account resolution failed'
            ], 500);
        }
    }

    /**
     * Create withdrawal request
     */
    public function createWithdrawal(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'amount' => 'required|numeric|min:1000',
            'account_number' => 'required|string',
            'bank_code' => 'required|string',
            'account_name' => 'required|string',
            'provider' => 'required|in:paystack,flutterwave'
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        try {
            $user = auth()->user();
            
            // Check if user has sufficient balance
            $wallet = DB::table('wallets')->where('user_id', $user->id)->first();
            if (!$wallet || $wallet->cash_balance < $request->amount) {
                return response()->json([
                    'success' => false,
                    'message' => 'Insufficient balance'
                ], 400);
            }

            $reference = 'WTH_' . time() . '_' . $user->id;

            // Create withdrawal record
            DB::table('withdrawals')->insert([
                'user_id' => $user->id,
                'reference' => $reference,
                'amount' => $request->amount,
                'account_number' => $request->account_number,
                'bank_code' => $request->bank_code,
                'account_name' => $request->account_name,
                'provider' => $request->provider,
                'status' => 'pending',
                'created_at' => now(),
                'updated_at' => now()
            ]);

            // Deduct from wallet
            DB::table('wallets')
                ->where('user_id', $user->id)
                ->decrement('cash_balance', $request->amount);

            return response()->json([
                'success' => true,
                'data' => [
                    'reference' => $reference,
                    'amount' => $request->amount,
                    'status' => 'pending'
                ]
            ]);

        } catch (\Exception $e) {
            Log::error('Withdrawal creation failed: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Withdrawal creation failed'
            ], 500);
        }
    }

    /**
     * Get payment history
     */
    public function getPaymentHistory(Request $request)
    {
        try {
            $user = auth()->user();
            $page = $request->get('page', 1);
            $limit = $request->get('limit', 20);

            $payments = DB::table('payments')
                ->where('user_id', $user->id)
                ->orderBy('created_at', 'desc')
                ->paginate($limit, ['*'], 'page', $page);

            return response()->json([
                'success' => true,
                'data' => $payments
            ]);

        } catch (\Exception $e) {
            Log::error('Payment history fetch failed: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Failed to fetch payment history'
            ], 500);
        }
    }
}
