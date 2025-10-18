<?php

namespace App\Http\Controllers;

use App\Services\MatchVerificationService;
use App\Models\MatchVerification;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Validator;

class MatchVerificationController extends Controller
{
    protected MatchVerificationService $verificationService;

    public function __construct(MatchVerificationService $verificationService)
    {
        $this->verificationService = $verificationService;
    }

    /**
     * Verify match result
     */
    public function verifyMatch(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'match_id' => 'required|exists:matches,id',
            'winner_id' => 'required|exists:users,id',
            'final_score' => 'required|array',
            'final_score.player1' => 'required|integer|min:0',
            'final_score.player2' => 'required|integer|min:0',
            'duration' => 'required|integer|min:1',
            'notes' => 'nullable|string|max:1000',
            'proof' => 'nullable|array',
            'proof.photos.*' => 'nullable|file|image|max:10240', // 10MB max
            'proof.videos.*' => 'nullable|file|mimes:mp4,avi,mov|max:102400', // 100MB max
            'proof.scoreboard_photo' => 'nullable|file|image|max:10240'
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        $result = $this->verificationService->verifyMatch($request->all());

        if ($result['success']) {
            return response()->json([
                'success' => true,
                'message' => $result['message'],
                'data' => [
                    'verification_id' => $result['verification_id'],
                    'match_id' => $result['match_id']
                ]
            ]);
        }

        return response()->json([
            'success' => false,
            'message' => $result['message']
        ], 400);
    }

    /**
     * Get verification details
     */
    public function getVerificationDetails(Request $request, string $verificationId): JsonResponse
    {
        try {
            $details = $this->verificationService->getVerificationDetails($verificationId);

            return response()->json([
                'success' => true,
                'data' => $details
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Verification not found'
            ], 404);
        }
    }

    /**
     * Verify proof integrity
     */
    public function verifyProofIntegrity(Request $request, string $verificationId): JsonResponse
    {
        try {
            $results = $this->verificationService->verifyProofIntegrity($verificationId);

            return response()->json([
                'success' => true,
                'data' => $results
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to verify proof integrity'
            ], 500);
        }
    }

    /**
     * Get verification statistics
     */
    public function getVerificationStats(): JsonResponse
    {
        $stats = $this->verificationService->getVerificationStats();

        return response()->json([
            'success' => true,
            'data' => $stats
        ]);
    }

    /**
     * Get pending verifications (Admin only)
     */
    public function getPendingVerifications(Request $request): JsonResponse
    {
        $perPage = $request->get('per_page', 20);
        $page = $request->get('page', 1);

        $verifications = MatchVerification::with(['match', 'verifier', 'winner'])
            ->where('status', 'pending_review')
            ->orderBy('created_at', 'desc')
            ->paginate($perPage, ['*'], 'page', $page);

        return response()->json([
            'success' => true,
            'data' => $verifications
        ]);
    }

    /**
     * Approve verification (Admin only)
     */
    public function approveVerification(Request $request, string $verificationId): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'notes' => 'nullable|string|max:1000'
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        try {
            $verification = MatchVerification::findOrFail($verificationId);
            
            $verification->update([
                'status' => 'verified',
                'admin_notes' => $request->notes,
                'approved_by' => auth()->id(),
                'approved_at' => now()
            ]);

            return response()->json([
                'success' => true,
                'message' => 'Verification approved successfully'
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to approve verification'
            ], 500);
        }
    }

    /**
     * Reject verification (Admin only)
     */
    public function rejectVerification(Request $request, string $verificationId): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'reason' => 'required|string|max:1000'
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        try {
            $verification = MatchVerification::findOrFail($verificationId);
            
            $verification->update([
                'status' => 'rejected',
                'admin_notes' => $request->reason,
                'approved_by' => auth()->id(),
                'approved_at' => now()
            ]);

            // Revert match status
            $verification->match->update([
                'status' => 'disputed'
            ]);

            return response()->json([
                'success' => true,
                'message' => 'Verification rejected successfully'
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to reject verification'
            ], 500);
        }
    }

    /**
     * Get user's verification history
     */
    public function getUserVerificationHistory(Request $request): JsonResponse
    {
        $userId = $request->user()->id;
        $perPage = $request->get('per_page', 20);
        $page = $request->get('page', 1);

        $verifications = MatchVerification::with(['match', 'verifier'])
            ->whereHas('match', function ($query) use ($userId) {
                $query->where('player1_id', $userId)
                      ->orWhere('player2_id', $userId);
            })
            ->orderBy('created_at', 'desc')
            ->paginate($perPage, ['*'], 'page', $page);

        return response()->json([
            'success' => true,
            'data' => $verifications
        ]);
    }

    /**
     * Get verification analytics
     */
    public function getVerificationAnalytics(Request $request): JsonResponse
    {
        $dateFrom = $request->get('date_from', now()->subDays(30)->toDateString());
        $dateTo = $request->get('date_to', now()->toDateString());

        $analytics = [
            'total_verifications' => MatchVerification::whereBetween('created_at', [$dateFrom, $dateTo])->count(),
            'verified_matches' => MatchVerification::where('status', 'verified')
                ->whereBetween('created_at', [$dateFrom, $dateTo])->count(),
            'pending_verifications' => MatchVerification::where('status', 'pending_review')
                ->whereBetween('created_at', [$dateFrom, $dateTo])->count(),
            'rejected_verifications' => MatchVerification::where('status', 'rejected')
                ->whereBetween('created_at', [$dateFrom, $dateTo])->count(),
            'average_verification_time' => MatchVerification::where('status', 'verified')
                ->whereBetween('created_at', [$dateFrom, $dateTo])
                ->avg('duration_minutes'),
            'verification_trends' => $this->getVerificationTrends($dateFrom, $dateTo)
        ];

        return response()->json([
            'success' => true,
            'data' => $analytics
        ]);
    }

    /**
     * Get verification trends
     */
    protected function getVerificationTrends(string $dateFrom, string $dateTo): array
    {
        $trends = MatchVerification::selectRaw('DATE(created_at) as date, COUNT(*) as count')
            ->whereBetween('created_at', [$dateFrom, $dateTo])
            ->groupBy('date')
            ->orderBy('date')
            ->get();

        return $trends->map(function ($trend) {
            return [
                'date' => $trend->date,
                'count' => $trend->count
            ];
        });
    }
}
