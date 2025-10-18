<?php

namespace App\Http\Controllers;

use App\Services\ShoutoutService;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Validator;

class ShoutoutController extends Controller
{
    protected $shoutoutService;

    public function __construct(ShoutoutService $shoutoutService)
    {
        $this->shoutoutService = $shoutoutService;
    }

    /**
     * Create a new shoutout
     */
    public function createShoutout(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'target_user_id' => 'required|exists:users,id',
            'message' => 'nullable|string|max:500',
            'audio_file' => 'nullable|file|mimes:mp3,wav,ogg|max:5120', // 5MB max
            'audio_duration' => 'nullable|integer|min:1|max:15'
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Invalid request data',
                'errors' => $validator->errors()
            ], 422);
        }

        $data = $request->all();
        $data['user_id'] = Auth::id();

        $result = $this->shoutoutService->createShoutout($data);

        if ($result['success']) {
            return response()->json($result, 201);
        }

        return response()->json($result, 400);
    }

    /**
     * Get user's shoutout statistics
     */
    public function getUserStats(): JsonResponse
    {
        $userId = Auth::id();
        $stats = $this->shoutoutService->getUserShoutoutStats($userId);

        return response()->json([
            'success' => true,
            'data' => $stats
        ]);
    }

    /**
     * Get shoutout feed posts
     */
    public function getFeedPosts(Request $request): JsonResponse
    {
        $limit = $request->get('limit', 20);
        $posts = $this->shoutoutService->getShoutoutFeedPosts($limit);

        return response()->json([
            'success' => true,
            'data' => $posts
        ]);
    }

    /**
     * Get user's shoutout history
     */
    public function getUserHistory(Request $request): JsonResponse
    {
        $userId = Auth::id();
        $type = $request->get('type', 'all'); // all, given, received

        $history = $this->shoutoutService->getUserShoutoutHistory($userId, $type);

        return response()->json([
            'success' => true,
            'data' => $history
        ]);
    }

    /**
     * Get shoutout analytics (admin only)
     */
    public function getAnalytics(): JsonResponse
    {
        $analytics = $this->shoutoutService->getShoutoutAnalytics();

        return response()->json([
            'success' => true,
            'data' => $analytics
        ]);
    }

    /**
     * Clean up expired shoutouts (admin only)
     */
    public function cleanupExpired(): JsonResponse
    {
        $count = $this->shoutoutService->cleanupExpiredShoutouts();

        return response()->json([
            'success' => true,
            'message' => "Cleaned up {$count} expired shoutouts",
            'count' => $count
        ]);
    }
}

