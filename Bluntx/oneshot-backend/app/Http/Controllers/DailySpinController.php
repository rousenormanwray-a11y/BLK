<?php

namespace App\Http\Controllers;

use App\Services\DailySpinService;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Validator;

class DailySpinController extends Controller
{
    protected $dailySpinService;

    public function __construct(DailySpinService $dailySpinService)
    {
        $this->dailySpinService = $dailySpinService;
    }

    /**
     * Process daily spin
     */
    public function spin(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'is_double_spin' => 'boolean'
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Invalid request data',
                'errors' => $validator->errors()
            ], 422);
        }

        $userId = Auth::id();
        $isDoubleSpin = $request->boolean('is_double_spin', false);

        $result = $this->dailySpinService->processDailySpin($userId, $isDoubleSpin);

        if ($result['success']) {
            return response()->json($result, 200);
        }

        return response()->json($result, 400);
    }

    /**
     * Get user's streak information
     */
    public function getStreakInfo(): JsonResponse
    {
        $userId = Auth::id();
        $streakInfo = $this->dailySpinService->getUserStreakInfo($userId);

        return response()->json([
            'success' => true,
            'data' => $streakInfo
        ]);
    }

    /**
     * Get user's spin history
     */
    public function getSpinHistory(Request $request): JsonResponse
    {
        $userId = Auth::id();
        $limit = $request->get('limit', 30);

        $history = $this->dailySpinService->getUserSpinHistory($userId, $limit);

        return response()->json([
            'success' => true,
            'data' => $history
        ]);
    }

    /**
     * Get daily spin statistics (admin only)
     */
    public function getStats(): JsonResponse
    {
        $stats = $this->dailySpinService->getDailySpinStats();

        return response()->json([
            'success' => true,
            'data' => $stats
        ]);
    }
}

