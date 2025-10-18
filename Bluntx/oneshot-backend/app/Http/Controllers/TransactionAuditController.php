<?php

namespace App\Http\Controllers;

use App\Models\Transaction;
use App\Models\TransactionAudit;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Validator;

class TransactionAuditController extends Controller
{
    /**
     * Get all transactions with audit trails
     */
    public function index(Request $request): JsonResponse
    {
        $query = Transaction::with(['user', 'auditTrail']);

        // Apply filters
        if ($request->has('type')) {
            $query->where('type', $request->type);
        }

        if ($request->has('status')) {
            $query->where('status', $request->status);
        }

        if ($request->has('user_id')) {
            $query->where('user_id', $request->user_id);
        }

        if ($request->has('date_from')) {
            $query->whereDate('created_at', '>=', $request->date_from);
        }

        if ($request->has('date_to')) {
            $query->whereDate('created_at', '<=', $request->date_to);
        }

        if ($request->has('search')) {
            $search = $request->search;
            $query->where(function($q) use ($search) {
                $q->where('reference', 'like', "%{$search}%")
                  ->orWhere('description', 'like', "%{$search}%")
                  ->orWhereHas('user', function($userQuery) use ($search) {
                      $userQuery->where('nickname', 'like', "%{$search}%");
                  });
            });
        }

        // Apply sorting
        $sortBy = $request->get('sort_by', 'created_at');
        $sortOrder = $request->get('sort_order', 'desc');
        $query->orderBy($sortBy, $sortOrder);

        $transactions = $query->paginate($request->get('per_page', 15));

        return response()->json([
            'success' => true,
            'data' => $transactions
        ]);
    }

    /**
     * Get a specific transaction with full audit trail
     */
    public function show(string $id): JsonResponse
    {
        $transaction = Transaction::with(['user', 'auditTrail.performedBy'])
            ->findOrFail($id);

        return response()->json([
            'success' => true,
            'data' => $transaction
        ]);
    }

    /**
     * Get transaction audit statistics
     */
    public function getStats(Request $request): JsonResponse
    {
        $dateFrom = $request->get('date_from', now()->subDays(30)->format('Y-m-d'));
        $dateTo = $request->get('date_to', now()->format('Y-m-d'));

        $stats = [
            'total_transactions' => Transaction::whereBetween('created_at', [$dateFrom, $dateTo])->count(),
            'total_volume' => Transaction::whereBetween('created_at', [$dateFrom, $dateTo])->sum('amount'),
            'total_fees' => Transaction::whereBetween('created_at', [$dateFrom, $dateTo])->sum('transaction_fee'),
            'transactions_by_type' => Transaction::selectRaw('type, COUNT(*) as count, SUM(amount) as total_amount')
                ->whereBetween('created_at', [$dateFrom, $dateTo])
                ->groupBy('type')
                ->get(),
            'transactions_by_status' => Transaction::selectRaw('status, COUNT(*) as count, SUM(amount) as total_amount')
                ->whereBetween('created_at', [$dateFrom, $dateTo])
                ->groupBy('status')
                ->get(),
            'transactions_by_payment_provider' => Transaction::selectRaw('payment_provider, COUNT(*) as count, SUM(amount) as total_amount')
                ->whereBetween('created_at', [$dateFrom, $dateTo])
                ->groupBy('payment_provider')
                ->get(),
            'daily_transactions' => Transaction::selectRaw('DATE(created_at) as date, COUNT(*) as count, SUM(amount) as total_amount')
                ->whereBetween('created_at', [$dateFrom, $dateTo])
                ->groupBy('date')
                ->orderBy('date')
                ->get(),
            'failed_transactions' => Transaction::where('status', 'failed')
                ->whereBetween('created_at', [$dateFrom, $dateTo])
                ->count(),
            'average_transaction_amount' => Transaction::whereBetween('created_at', [$dateFrom, $dateTo])
                ->avg('amount'),
            'top_users_by_volume' => Transaction::selectRaw('user_id, COUNT(*) as transaction_count, SUM(amount) as total_amount')
                ->whereBetween('created_at', [$dateFrom, $dateTo])
                ->with('user:id,nickname')
                ->groupBy('user_id')
                ->orderBy('total_amount', 'desc')
                ->limit(10)
                ->get()
        ];

        return response()->json([
            'success' => true,
            'data' => $stats
        ]);
    }

    /**
     * Get audit trail for a specific transaction
     */
    public function getAuditTrail(string $id): JsonResponse
    {
        $auditTrail = TransactionAudit::where('transaction_id', $id)
            ->with('performedBy:id,nickname')
            ->orderBy('created_at', 'desc')
            ->get();

        return response()->json([
            'success' => true,
            'data' => $auditTrail
        ]);
    }

    /**
     * Export transactions to CSV
     */
    public function export(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'date_from' => 'required|date',
            'date_to' => 'required|date|after_or_equal:date_from',
            'format' => 'in:csv,excel,pdf'
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        $query = Transaction::with(['user']);

        if ($request->has('type')) {
            $query->where('type', $request->type);
        }

        if ($request->has('status')) {
            $query->where('status', $request->status);
        }

        $transactions = $query->whereBetween('created_at', [$request->date_from, $request->date_to])
            ->orderBy('created_at', 'desc')
            ->get();

        // Generate export file
        $filename = 'transactions_' . $request->date_from . '_to_' . $request->date_to . '.' . $request->format;
        
        // Here you would implement the actual export logic
        // For now, return the data that would be exported
        return response()->json([
            'success' => true,
            'message' => 'Export generated successfully',
            'data' => [
                'filename' => $filename,
                'transaction_count' => $transactions->count(),
                'total_amount' => $transactions->sum('amount'),
                'transactions' => $transactions
            ]
        ]);
    }

    /**
     * Get suspicious transactions
     */
    public function getSuspiciousTransactions(Request $request): JsonResponse
    {
        $suspiciousTransactions = [];

        // Large transactions (above ₦100,000)
        $largeTransactions = Transaction::where('amount', '>', 10000000) // 100,000 in kobo
            ->where('created_at', '>=', now()->subDays(7))
            ->with(['user'])
            ->get();

        foreach ($largeTransactions as $transaction) {
            $suspiciousTransactions[] = [
                'transaction' => $transaction,
                'reason' => 'Large transaction amount',
                'risk_level' => 'medium'
            ];
        }

        // Rapid consecutive transactions from same user
        $rapidTransactions = DB::table('transactions')
            ->select('user_id', DB::raw('COUNT(*) as transaction_count'))
            ->where('created_at', '>=', now()->subHours(1))
            ->groupBy('user_id')
            ->having('transaction_count', '>=', 10)
            ->get();

        foreach ($rapidTransactions as $rapid) {
            $transactions = Transaction::where('user_id', $rapid->user_id)
                ->where('created_at', '>=', now()->subHours(1))
                ->with(['user'])
                ->get();

            $suspiciousTransactions[] = [
                'transactions' => $transactions,
                'reason' => 'Rapid consecutive transactions',
                'risk_level' => 'high'
            ];
        }

        // Failed transactions followed by successful ones
        $failedThenSuccess = DB::table('transactions as t1')
            ->join('transactions as t2', function($join) {
                $join->on('t1.user_id', '=', 't2.user_id')
                     ->whereRaw('t2.created_at > t1.created_at')
                     ->whereRaw('TIMESTAMPDIFF(MINUTE, t1.created_at, t2.created_at) <= 5');
            })
            ->where('t1.status', 'failed')
            ->where('t2.status', 'completed')
            ->where('t1.created_at', '>=', now()->subDays(1))
            ->select('t1.*', 't2.*')
            ->get();

        foreach ($failedThenSuccess as $pair) {
            $suspiciousTransactions[] = [
                'failed_transaction' => Transaction::find($pair->id),
                'successful_transaction' => Transaction::find($pair->id),
                'reason' => 'Failed transaction followed by successful one',
                'risk_level' => 'medium'
            ];
        }

        return response()->json([
            'success' => true,
            'data' => $suspiciousTransactions
        ]);
    }

    /**
     * Get transaction patterns
     */
    public function getTransactionPatterns(Request $request): JsonResponse
    {
        $patterns = [];

        // Hourly transaction patterns
        $hourlyPatterns = Transaction::selectRaw('HOUR(created_at) as hour, COUNT(*) as count, AVG(amount) as avg_amount')
            ->where('created_at', '>=', now()->subDays(30))
            ->groupBy('hour')
            ->orderBy('hour')
            ->get();

        $patterns['hourly'] = $hourlyPatterns;

        // Daily transaction patterns
        $dailyPatterns = Transaction::selectRaw('DAYOFWEEK(created_at) as day_of_week, COUNT(*) as count, AVG(amount) as avg_amount')
            ->where('created_at', '>=', now()->subDays(30))
            ->groupBy('day_of_week')
            ->orderBy('day_of_week')
            ->get();

        $patterns['daily'] = $dailyPatterns;

        // Payment method preferences
        $paymentMethodPatterns = Transaction::selectRaw('payment_method, COUNT(*) as count, AVG(amount) as avg_amount')
            ->where('created_at', '>=', now()->subDays(30))
            ->groupBy('payment_method')
            ->get();

        $patterns['payment_methods'] = $paymentMethodPatterns;

        // User transaction frequency
        $userFrequency = Transaction::selectRaw('user_id, COUNT(*) as transaction_count, AVG(amount) as avg_amount')
            ->where('created_at', '>=', now()->subDays(30))
            ->with('user:id,nickname')
            ->groupBy('user_id')
            ->orderBy('transaction_count', 'desc')
            ->limit(20)
            ->get();

        $patterns['user_frequency'] = $userFrequency;

        return response()->json([
            'success' => true,
            'data' => $patterns
        ]);
    }

    /**
     * Create audit entry for a transaction
     */
    public function createAuditEntry(Request $request, string $id): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'action' => 'required|string|max:255',
            'description' => 'required|string|max:1000',
            'changes' => 'nullable|array'
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        $transaction = Transaction::findOrFail($id);

        $auditEntry = TransactionAudit::create([
            'transaction_id' => $transaction->id,
            'action' => $request->action,
            'description' => $request->description,
            'performed_by' => auth()->id(),
            'ip_address' => $request->ip(),
            'user_agent' => $request->userAgent(),
            'changes' => $request->changes ?? []
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Audit entry created successfully',
            'data' => $auditEntry->load('performedBy:id,nickname')
        ]);
    }
}
