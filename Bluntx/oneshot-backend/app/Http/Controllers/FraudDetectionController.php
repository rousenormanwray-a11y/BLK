<?php

namespace App\Http\Controllers;

use App\Models\FraudAlert;
use App\Models\FraudPattern;
use App\Models\User;
use App\Models\Match;
use App\Models\Transaction;
use App\Services\NotificationService;
use App\Services\FraudDetectionService;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Carbon\Carbon;

class FraudDetectionController extends Controller
{
    protected NotificationService $notificationService;
    protected FraudDetectionService $fraudDetectionService;

    public function __construct(
        NotificationService $notificationService,
        FraudDetectionService $fraudDetectionService
    ) {
        $this->notificationService = $notificationService;
        $this->fraudDetectionService = $fraudDetectionService;
    }

    /**
     * Get fraud alerts
     */
    public function getAlerts(Request $request): JsonResponse
    {
        // Check if user is admin
        if (!$request->user()->hasRole('admin')) {
            return response()->json([
                'success' => false,
                'message' => 'Unauthorized'
            ], 403);
        }

        $query = FraudAlert::with(['user']);

        // Filter by severity
        if ($request->has('severity') && $request->get('severity') !== 'all') {
            $query->where('severity', $request->get('severity'));
        }

        // Filter by status
        if ($request->has('status') && $request->get('status') !== 'all') {
            $query->where('status', $request->get('status'));
        }

        // Filter by type
        if ($request->has('type') && $request->get('type') !== 'all') {
            $query->where('type', $request->get('type'));
        }

        // Search
        if ($request->has('search') && $request->get('search')) {
            $search = $request->get('search');
            $query->where(function($q) use ($search) {
                $q->where('title', 'like', "%{$search}%")
                  ->orWhere('description', 'like', "%{$search}%")
                  ->orWhereHas('user', function($userQuery) use ($search) {
                      $userQuery->where('nickname', 'like', "%{$search}%");
                  });
            });
        }

        // Sort by created date
        $query->orderBy('created_at', 'desc');

        $alerts = $query->paginate(20);

            return response()->json([
                'success' => true,
            'data' => $alerts
        ]);
    }

    /**
     * Get fraud alert details
     */
    public function getAlert(string $id): JsonResponse
    {
        // Check if user is admin
        if (!$request->user()->hasRole('admin')) {
            return response()->json([
                'success' => false,
                'message' => 'Unauthorized'
            ], 403);
        }

        $alert = FraudAlert::with(['user', 'evidence'])
            ->findOrFail($id);

        return response()->json([
            'success' => true,
            'data' => $alert
        ]);
    }

    /**
     * Resolve fraud alert
     */
    public function resolveAlert(Request $request, string $id): JsonResponse
    {
        // Check if user is admin
        if (!$request->user()->hasRole('admin')) {
            return response()->json([
                'success' => false,
                'message' => 'Unauthorized'
            ], 403);
        }

        $validator = Validator::make($request->all(), [
            'status' => 'required|in:resolved,false_positive,confirmed',
            'resolution_notes' => 'nullable|string|max:1000'
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        $alert = FraudAlert::findOrFail($id);

        try {
            DB::beginTransaction();

            $alert->update([
                'status' => $request->get('status'),
                'resolved_at' => now(),
                'resolved_by' => $request->user()->id,
                'resolution_notes' => $request->get('resolution_notes'),
                'updated_at' => now()
            ]);

            // If confirmed fraud, take action
            if ($request->get('status') === 'confirmed') {
                $this->handleConfirmedFraud($alert);
            }

            DB::commit();

            Log::info('Fraud alert resolved', [
                'alert_id' => $alert->id,
                'status' => $request->get('status'),
                'resolved_by' => $request->user()->id
            ]);

            return response()->json([
                'success' => true,
                'message' => 'Alert resolved successfully'
            ]);

        } catch (\Exception $e) {
            DB::rollBack();
            
            Log::error('Failed to resolve fraud alert', [
                'alert_id' => $alert->id,
                'error' => $e->getMessage()
            ]);

            return response()->json([
                'success' => false,
                'message' => 'Failed to resolve alert',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Get fraud patterns
     */
    public function getPatterns(Request $request): JsonResponse
    {
        // Check if user is admin
        if (!$request->user()->hasRole('admin')) {
                return response()->json([
                    'success' => false,
                'message' => 'Unauthorized'
            ], 403);
            }

        $patterns = FraudPattern::orderBy('created_at', 'desc')->get();

            return response()->json([
                'success' => true,
            'data' => $patterns
        ]);
    }

    /**
     * Get fraud statistics
     */
    public function getStats(Request $request): JsonResponse
    {
        // Check if user is admin
        if (!$request->user()->hasRole('admin')) {
            return response()->json([
                'success' => false,
                'message' => 'Unauthorized'
            ], 403);
        }

        $stats = [
            'total_alerts' => FraudAlert::count(),
            'pending_alerts' => FraudAlert::where('status', 'pending')->count(),
            'resolved_alerts' => FraudAlert::where('status', 'resolved')->count(),
            'false_positives' => FraudAlert::where('status', 'false_positive')->count(),
            'confirmed_fraud' => FraudAlert::where('status', 'confirmed')->count(),
            'risk_score_average' => FraudAlert::avg('risk_score') ?? 0,
            'alerts_by_type' => FraudAlert::selectRaw('type, count(*) as count')
                ->groupBy('type')
                ->pluck('count', 'type')
                ->toArray(),
            'alerts_by_severity' => FraudAlert::selectRaw('severity, count(*) as count')
                ->groupBy('severity')
                ->pluck('count', 'severity')
                ->toArray(),
            'top_risk_users' => $this->getTopRiskUsers()
        ];

        return response()->json([
            'success' => true,
            'data' => $stats
        ]);
    }

    /**
     * Create fraud pattern
     */
    public function createPattern(Request $request): JsonResponse
    {
        // Check if user is admin
        if (!$request->user()->hasRole('admin')) {
            return response()->json([
                'success' => false,
                'message' => 'Unauthorized'
            ], 403);
        }

            $validator = Validator::make($request->all(), [
            'name' => 'required|string|max:255',
            'description' => 'required|string|max:1000',
            'type' => 'required|string|max:100',
            'severity' => 'required|in:low,medium,high,critical',
            'conditions' => 'required|array',
            'is_active' => 'boolean'
            ]);

            if ($validator->fails()) {
                return response()->json([
                    'success' => false,
                    'message' => 'Validation failed',
                    'errors' => $validator->errors()
                ], 422);
            }

        try {
            $pattern = FraudPattern::create([
                'name' => $request->get('name'),
                'description' => $request->get('description'),
                'type' => $request->get('type'),
                'severity' => $request->get('severity'),
                'conditions' => $request->get('conditions'),
                'is_active' => $request->get('is_active', true)
            ]);

            Log::info('Fraud pattern created', [
                'pattern_id' => $pattern->id,
                'name' => $pattern->name,
                'created_by' => $request->user()->id
            ]);

            return response()->json([
                'success' => true,
                'message' => 'Fraud pattern created successfully',
                'data' => $pattern
            ]);

        } catch (\Exception $e) {
            Log::error('Failed to create fraud pattern', [
                'error' => $e->getMessage()
            ]);

            return response()->json([
                'success' => false,
                'message' => 'Failed to create fraud pattern',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Update fraud pattern
     */
    public function updatePattern(Request $request, string $id): JsonResponse
    {
        // Check if user is admin
        if (!$request->user()->hasRole('admin')) {
            return response()->json([
                'success' => false,
                'message' => 'Unauthorized'
            ], 403);
        }

        $pattern = FraudPattern::findOrFail($id);

            $validator = Validator::make($request->all(), [
            'name' => 'sometimes|string|max:255',
            'description' => 'sometimes|string|max:1000',
            'type' => 'sometimes|string|max:100',
            'severity' => 'sometimes|in:low,medium,high,critical',
            'conditions' => 'sometimes|array',
            'is_active' => 'sometimes|boolean'
            ]);

            if ($validator->fails()) {
                return response()->json([
                    'success' => false,
                    'message' => 'Validation failed',
                    'errors' => $validator->errors()
                ], 422);
            }

        try {
            $pattern->update($request->only([
                'name', 'description', 'type', 'severity', 'conditions', 'is_active'
            ]));

            Log::info('Fraud pattern updated', [
                'pattern_id' => $pattern->id,
                'updated_by' => $request->user()->id
            ]);

            return response()->json([
                'success' => true,
                'message' => 'Fraud pattern updated successfully',
                'data' => $pattern
            ]);

        } catch (\Exception $e) {
            Log::error('Failed to update fraud pattern', [
                'pattern_id' => $pattern->id,
                'error' => $e->getMessage()
            ]);

            return response()->json([
                'success' => false,
                'message' => 'Failed to update fraud pattern',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Delete fraud pattern
     */
    public function deletePattern(Request $request, string $id): JsonResponse
    {
        // Check if user is admin
        if (!$request->user()->hasRole('admin')) {
            return response()->json([
                'success' => false,
                'message' => 'Unauthorized'
            ], 403);
        }

        $pattern = FraudPattern::findOrFail($id);

        try {
            $pattern->delete();

            Log::info('Fraud pattern deleted', [
                'pattern_id' => $pattern->id,
                'deleted_by' => $request->user()->id
            ]);

            return response()->json([
                'success' => true,
                'message' => 'Fraud pattern deleted successfully'
            ]);

        } catch (\Exception $e) {
            Log::error('Failed to delete fraud pattern', [
                'pattern_id' => $pattern->id,
                'error' => $e->getMessage()
            ]);

            return response()->json([
                'success' => false,
                'message' => 'Failed to delete fraud pattern',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Run fraud detection scan
     */
    public function runScan(Request $request): JsonResponse
    {
        // Check if user is admin
        if (!$request->user()->hasRole('admin')) {
            return response()->json([
                'success' => false,
                'message' => 'Unauthorized'
            ], 403);
        }

        try {
            $results = $this->fraudDetectionService->runFullScan();

            Log::info('Fraud detection scan completed', [
                'alerts_generated' => $results['alerts_generated'],
                'users_scanned' => $results['users_scanned'],
                'scanned_by' => $request->user()->id
            ]);

            return response()->json([
                'success' => true,
                'message' => 'Fraud detection scan completed',
                'data' => $results
            ]);

        } catch (\Exception $e) {
            Log::error('Failed to run fraud detection scan', [
                'error' => $e->getMessage()
            ]);

            return response()->json([
                'success' => false,
                'message' => 'Failed to run fraud detection scan',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Get user risk assessment
     */
    public function getUserRiskAssessment(Request $request, string $userId): JsonResponse
    {
        // Check if user is admin
        if (!$request->user()->hasRole('admin')) {
                return response()->json([
                    'success' => false,
                'message' => 'Unauthorized'
            ], 403);
            }

        $user = User::findOrFail($userId);
        $riskAssessment = $this->fraudDetectionService->assessUserRisk($user);

            return response()->json([
                'success' => true,
            'data' => $riskAssessment
        ]);
    }

    /**
     * Handle confirmed fraud
     */
    private function handleConfirmedFraud(FraudAlert $alert): void
    {
        $user = $alert->user;

        // Suspend user account
        $user->update(['status' => 'suspended']);

        // Freeze user wallet
        $user->wallet()->update(['status' => 'frozen']);

        // Cancel pending transactions
        $user->transactions()
            ->where('status', 'pending')
            ->update(['status' => 'cancelled']);

        // Notify user
        $this->notificationService->notifyUser($user, 'account_suspended', [
            'reason' => 'Fraudulent activity detected',
            'alert_id' => $alert->id
        ]);

        // Notify admins
        $this->notifyAdminsOfConfirmedFraud($alert);
    }

    /**
     * Notify admins of confirmed fraud
     */
    private function notifyAdminsOfConfirmedFraud(FraudAlert $alert): void
    {
        $admins = User::whereHas('roles', function($query) {
            $query->where('name', 'admin');
        })->get();

        foreach ($admins as $admin) {
            $this->notificationService->notifyUser($admin, 'fraud_confirmed', [
                'alert_id' => $alert->id,
                'user_id' => $alert->user_id,
                'user_nickname' => $alert->user->nickname,
                'fraud_type' => $alert->type
            ]);
        }
    }

    /**
     * Get top risk users
     */
    private function getTopRiskUsers(): array
    {
        return FraudAlert::selectRaw('user_id, avg(risk_score) as avg_risk_score, count(*) as alert_count')
            ->with('user:id,nickname')
            ->groupBy('user_id')
            ->orderBy('avg_risk_score', 'desc')
            ->orderBy('alert_count', 'desc')
            ->limit(10)
            ->get()
            ->map(function($item) {
                return [
                    'user_id' => $item->user_id,
                    'nickname' => $item->user->nickname,
                    'risk_score' => round($item->avg_risk_score, 1),
                    'alert_count' => $item->alert_count
                ];
            })
            ->toArray();
    }
}