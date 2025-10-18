<?php

namespace App\Http\Controllers;

use App\Models\Friendship;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Validator;

class FriendshipController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $user = $request->user();
        $status = $request->get('status', 'accepted');

        $friendships = Friendship::forUser($user->id)
            ->where('status', $status)
            ->with(['user', 'friend'])
            ->get()
            ->map(function ($friendship) use ($user) {
                $friend = $friendship->user_id === $user->id ? $friendship->friend : $friendship->user;
                return [
                    'id' => $friendship->id,
                    'friend' => [
                        'id' => $friend->id,
                        'nickname' => $friend->nickname,
                        'avatar' => $friend->avatar,
                        'rank' => $friend->rank ?? 0,
                    ],
                    'status' => $friendship->status,
                    'requested_at' => $friendship->requested_at,
                    'accepted_at' => $friendship->accepted_at,
                ];
            });

        return response()->json([
            'success' => true,
            'data' => $friendships
        ]);
    }

    public function sendRequest(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'friend_id' => 'required|exists:users,id|different:user_id',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        $user = $request->user();
        $friendId = $request->friend_id;

        // Check if friendship already exists
        $existingFriendship = Friendship::betweenUsers($user->id, $friendId)->first();
        
        if ($existingFriendship) {
            return response()->json([
                'success' => false,
                'message' => 'Friendship request already exists or users are already friends'
            ], 400);
        }

        $friendship = Friendship::create([
            'user_id' => $user->id,
            'friend_id' => $friendId,
            'status' => Friendship::STATUS_PENDING,
            'requested_at' => now(),
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Friend request sent successfully',
            'data' => $friendship
        ]);
    }

    public function acceptRequest(Request $request, int $friendshipId): JsonResponse
    {
        $user = $request->user();
        
        $friendship = Friendship::where('id', $friendshipId)
            ->where('friend_id', $user->id)
            ->where('status', Friendship::STATUS_PENDING)
            ->first();

        if (!$friendship) {
            return response()->json([
                'success' => false,
                'message' => 'Friendship request not found'
            ], 404);
        }

        $friendship->update([
            'status' => Friendship::STATUS_ACCEPTED,
            'accepted_at' => now(),
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Friend request accepted',
            'data' => $friendship
        ]);
    }

    public function declineRequest(Request $request, int $friendshipId): JsonResponse
    {
        $user = $request->user();
        
        $friendship = Friendship::where('id', $friendshipId)
            ->where('friend_id', $user->id)
            ->where('status', Friendship::STATUS_PENDING)
            ->first();

        if (!$friendship) {
            return response()->json([
                'success' => false,
                'message' => 'Friendship request not found'
            ], 404);
        }

        $friendship->update([
            'status' => Friendship::STATUS_DECLINED,
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Friend request declined',
            'data' => $friendship
        ]);
    }

    public function removeFriend(Request $request, int $friendId): JsonResponse
    {
        $user = $request->user();
        
        $friendship = Friendship::betweenUsers($user->id, $friendId)
            ->where('status', Friendship::STATUS_ACCEPTED)
            ->first();

        if (!$friendship) {
            return response()->json([
                'success' => false,
                'message' => 'Friendship not found'
            ], 404);
        }

        $friendship->delete();

        return response()->json([
            'success' => true,
            'message' => 'Friend removed successfully'
        ]);
    }

    public function blockUser(Request $request, int $userId): JsonResponse
    {
        $user = $request->user();
        
        // Remove existing friendship if any
        Friendship::betweenUsers($user->id, $userId)->delete();

        // Create blocked relationship
        $friendship = Friendship::create([
            'user_id' => $user->id,
            'friend_id' => $userId,
            'status' => Friendship::STATUS_BLOCKED,
            'requested_at' => now(),
        ]);

        return response()->json([
            'success' => true,
            'message' => 'User blocked successfully',
            'data' => $friendship
        ]);
    }

    public function unblockUser(Request $request, int $userId): JsonResponse
    {
        $user = $request->user();
        
        $friendship = Friendship::betweenUsers($user->id, $userId)
            ->where('status', Friendship::STATUS_BLOCKED)
            ->first();

        if (!$friendship) {
            return response()->json([
                'success' => false,
                'message' => 'Blocked relationship not found'
            ], 404);
        }

        $friendship->delete();

        return response()->json([
            'success' => true,
            'message' => 'User unblocked successfully'
        ]);
    }

    public function getPendingRequests(Request $request): JsonResponse
    {
        $user = $request->user();
        
        $pendingRequests = Friendship::where('friend_id', $user->id)
            ->where('status', Friendship::STATUS_PENDING)
            ->with('user')
            ->get()
            ->map(function ($friendship) {
                return [
                    'id' => $friendship->id,
                    'user' => [
                        'id' => $friendship->user->id,
                        'nickname' => $friendship->user->nickname,
                        'avatar' => $friendship->user->avatar,
                        'rank' => $friendship->user->rank ?? 0,
                    ],
                    'requested_at' => $friendship->requested_at,
                ];
            });

        return response()->json([
            'success' => true,
            'data' => $pendingRequests
        ]);
    }

    public function searchUsers(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'query' => 'required|string|min:2',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        $user = $request->user();
        $query = $request->query;

        $users = User::where('id', '!=', $user->id)
            ->where(function ($q) use ($query) {
                $q->where('nickname', 'like', "%{$query}%")
                  ->orWhere('phone', 'like', "%{$query}%");
            })
            ->limit(20)
            ->get()
            ->map(function ($foundUser) use ($user) {
                $friendship = Friendship::betweenUsers($user->id, $foundUser->id)->first();
                
                return [
                    'id' => $foundUser->id,
                    'nickname' => $foundUser->nickname,
                    'avatar' => $foundUser->avatar,
                    'rank' => $foundUser->rank ?? 0,
                    'friendship_status' => $friendship ? $friendship->status : null,
                ];
            });

        return response()->json([
            'success' => true,
            'data' => $users
        ]);
    }
}
