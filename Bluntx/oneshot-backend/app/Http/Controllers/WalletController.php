<?php

namespace App\Http\Controllers;

use App\Models\Wallet;
use App\Models\Transaction;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Facades\DB;

class WalletController extends Controller
{
    /**
     * Get wallet balance
     */
    public function index(Request $request): JsonResponse
    {
        $wallet = $request->user()->wallet;
        
        if (!$wallet) {
            return response()->json([
                'success' => false,
                'message' => 'Wallet not found'
            ], 404);
        }
        
        return response()->json([
            'success' => true,
            'data' => $wallet
        ]);
    }

    /**
     * Fund wallet
     */
    public function fund(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'amount' => 'required|numeric|min:100|max:1000000',
            'provider' => 'required|string|in:paystack,flutterwave,monnify',
            'payment_reference' => 'required|string',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        $user = $request->user();
        $wallet = $user->wallet;
        
        if (!$wallet) {
            return response()->json([
                'success' => false,
                'message' => 'Wallet not found'
            ], 404);
        }

        DB::beginTransaction();
        
        try {
            // Create transaction record
            $transaction = Transaction::create([
                'user_id' => $user->id,
                'type' => 'fund',
                'amount' => $request->amount,
                'provider' => $request->provider,
                'reference' => $request->payment_reference,
                'status' => 'completed',
                'description' => 'Wallet funding via ' . $request->provider,
            ]);
            
            // Update wallet balance
            $wallet->increment('cash_balance', $request->amount);
            
            DB::commit();
            
            return response()->json([
                'success' => true,
                'message' => 'Wallet funded successfully',
                'data' => [
                    'transaction' => $transaction,
                    'wallet' => $wallet->fresh()
                ]
            ]);
            
        } catch (\Exception $e) {
            DB::rollBack();
            
            return response()->json([
                'success' => false,
                'message' => 'Failed to fund wallet',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Withdraw from wallet
     */
    public function withdraw(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'amount' => 'required|numeric|min:100|max:1000000',
            'provider' => 'required|string|in:paystack,flutterwave,monnify',
            'account_details' => 'required|array',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        $user = $request->user();
        $wallet = $user->wallet;
        
        if (!$wallet || $wallet->cash_balance < $request->amount) {
            return response()->json([
                'success' => false,
                'message' => 'Insufficient balance'
            ], 400);
        }

        DB::beginTransaction();
        
        try {
            // Create transaction record
            $transaction = Transaction::create([
                'user_id' => $user->id,
                'type' => 'withdraw',
                'amount' => $request->amount,
                'provider' => $request->provider,
                'reference' => 'WTH' . time() . rand(1000, 9999),
                'status' => 'pending',
                'description' => 'Wallet withdrawal via ' . $request->provider,
                'metadata' => json_encode($request->account_details),
            ]);
            
            // Update wallet balance
            $wallet->decrement('cash_balance', $request->amount);
            
            DB::commit();
            
            return response()->json([
                'success' => true,
                'message' => 'Withdrawal request submitted',
                'data' => [
                    'transaction' => $transaction,
                    'wallet' => $wallet->fresh()
                ]
            ]);
            
        } catch (\Exception $e) {
            DB::rollBack();
            
            return response()->json([
                'success' => false,
                'message' => 'Failed to process withdrawal',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Transfer to another user
     */
    public function transfer(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'amount' => 'required|numeric|min:10|max:100000',
            'recipient_phone' => 'required|string|regex:/^0[789][01]\d{8}$/',
            'description' => 'sometimes|string|max:255',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        $user = $request->user();
        $wallet = $user->wallet;
        
        // Find recipient
        $recipient = \App\Models\User::where('phone', $request->recipient_phone)->first();
        
        if (!$recipient) {
            return response()->json([
                'success' => false,
                'message' => 'Recipient not found'
            ], 404);
        }
        
        if ($recipient->id === $user->id) {
            return response()->json([
                'success' => false,
                'message' => 'Cannot transfer to yourself'
            ], 400);
        }
        
        if (!$wallet || $wallet->cash_balance < $request->amount) {
            return response()->json([
                'success' => false,
                'message' => 'Insufficient balance'
            ], 400);
        }

        DB::beginTransaction();
        
        try {
            $reference = 'TRF' . time() . rand(1000, 9999);
            
            // Create sender transaction
            Transaction::create([
                'user_id' => $user->id,
                'type' => 'transfer_out',
                'amount' => $request->amount,
                'reference' => $reference,
                'status' => 'completed',
                'description' => 'Transfer to ' . $recipient->nickname,
                'metadata' => json_encode(['recipient_id' => $recipient->id]),
            ]);
            
            // Create recipient transaction
            Transaction::create([
                'user_id' => $recipient->id,
                'type' => 'transfer_in',
                'amount' => $request->amount,
                'reference' => $reference,
                'status' => 'completed',
                'description' => 'Transfer from ' . $user->nickname,
                'metadata' => json_encode(['sender_id' => $user->id]),
            ]);
            
            // Update balances
            $wallet->decrement('cash_balance', $request->amount);
            $recipient->wallet->increment('cash_balance', $request->amount);
            
            DB::commit();
            
            return response()->json([
                'success' => true,
                'message' => 'Transfer completed successfully',
                'data' => [
                    'wallet' => $wallet->fresh(),
                    'recipient' => $recipient->nickname
                ]
            ]);
            
        } catch (\Exception $e) {
            DB::rollBack();
            
            return response()->json([
                'success' => false,
                'message' => 'Failed to process transfer',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Get transaction history
     */
    public function history(Request $request): JsonResponse
    {
        $user = $request->user();
        
        $transactions = Transaction::where('user_id', $user->id)
            ->orderBy('created_at', 'desc')
            ->paginate(20);
        
        return response()->json([
            'success' => true,
            'data' => $transactions
        ]);
    }
}
