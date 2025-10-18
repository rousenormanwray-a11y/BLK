<?php

namespace App\Http\Controllers;

use App\Events\UserLocationUpdated;
use App\Events\ChatMessageSent;
use App\Events\NotificationSent;
use App\Events\ChallengeUpdate;
use App\Events\TournamentUpdate;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Validator;

class WebSocketController extends Controller
{
    /**
     * Update user location
     */
    public function updateLocation(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'latitude' => 'required|numeric|between:-90,90',
            'longitude' => 'required|numeric|between:-180,180',
            'accuracy' => 'nullable|numeric|min:0'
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
            
            // Update user location in database
            DB::table('users')
                ->where('id', $user->id)
                ->update([
                    'latitude' => $request->latitude,
                    'longitude' => $request->longitude,
                    'last_location_update' => now(),
                    'updated_at' => now()
                ]);

            // Store location history
            DB::table('location_history')->insert([
                'user_id' => $user->id,
                'latitude' => $request->latitude,
                'longitude' => $request->longitude,
                'accuracy' => $request->accuracy,
                'created_at' => now()
            ]);

            // Broadcast location update
            broadcast(new UserLocationUpdated(
                $user->id,
                $request->latitude,
                $request->longitude,
                $request->accuracy
            ));

            return response()->json([
                'success' => true,
                'message' => 'Location updated successfully'
            ]);

        } catch (\Exception $e) {
            Log::error('Location update failed: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Location update failed'
            ], 500);
        }
    }

    /**
     * Send chat message
     */
    public function sendChatMessage(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'recipient_id' => 'required|exists:users,id',
            'message' => 'required|string|max:1000',
            'message_type' => 'nullable|in:text,image,file'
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
            
            // Check if users are friends
            $friendship = DB::table('friendships')
                ->where(function($query) use ($user, $request) {
                    $query->where('user_id', $user->id)
                          ->where('friend_id', $request->recipient_id)
                          ->where('status', 'accepted');
                })
                ->orWhere(function($query) use ($user, $request) {
                    $query->where('user_id', $request->recipient_id)
                          ->where('friend_id', $user->id)
                          ->where('status', 'accepted');
                })
                ->first();

            if (!$friendship) {
                return response()->json([
                    'success' => false,
                    'message' => 'You can only send messages to friends'
                ], 403);
            }

            // Save message to database
            $messageId = DB::table('chat_messages')->insertGetId([
                'sender_id' => $user->id,
                'recipient_id' => $request->recipient_id,
                'message' => $request->message,
                'message_type' => $request->message_type ?? 'text',
                'status' => 'sent',
                'created_at' => now(),
                'updated_at' => now()
            ]);

            $message = DB::table('chat_messages')
                ->join('users', 'chat_messages.sender_id', '=', 'users.id')
                ->where('chat_messages.id', $messageId)
                ->select('chat_messages.*', 'users.nickname as sender_nickname', 'users.avatar as sender_avatar')
                ->first();

            // Broadcast message
            broadcast(new ChatMessageSent($message));

            // Send push notification to recipient
            $recipient = DB::table('users')->where('id', $request->recipient_id)->first();
            if ($recipient && $recipient->phone) {
                // This would integrate with your notification service
                // For now, we'll just log it
                Log::info("Chat message notification for user {$recipient->id}: {$request->message}");
            }

            return response()->json([
                'success' => true,
                'data' => [
                    'message_id' => $messageId,
                    'message' => $message
                ]
            ]);

        } catch (\Exception $e) {
            Log::error('Chat message sending failed: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Failed to send message'
            ], 500);
        }
    }

    /**
     * Send notification
     */
    public function sendNotification(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'recipient_id' => 'required|exists:users,id',
            'title' => 'required|string|max:255',
            'message' => 'required|string|max:1000',
            'type' => 'required|in:challenge,tournament,payment,general',
            'data' => 'nullable|array'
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
            
            // Save notification to database
            $notificationId = DB::table('notifications')->insertGetId([
                'user_id' => $request->recipient_id,
                'sender_id' => $user->id,
                'title' => $request->title,
                'message' => $request->message,
                'type' => $request->type,
                'data' => json_encode($request->data ?? []),
                'status' => 'unread',
                'created_at' => now(),
                'updated_at' => now()
            ]);

            $notification = DB::table('notifications')
                ->join('users', 'notifications.sender_id', '=', 'users.id')
                ->where('notifications.id', $notificationId)
                ->select('notifications.*', 'users.nickname as sender_nickname')
                ->first();

            // Broadcast notification
            broadcast(new NotificationSent($notification));

            return response()->json([
                'success' => true,
                'data' => [
                    'notification_id' => $notificationId,
                    'notification' => $notification
                ]
            ]);

        } catch (\Exception $e) {
            Log::error('Notification sending failed: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Failed to send notification'
            ], 500);
        }
    }

    /**
     * Update challenge status
     */
    public function updateChallenge(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'challenge_id' => 'required|exists:challenges,id',
            'status' => 'required|in:pending,accepted,declined,completed,cancelled',
            'message' => 'nullable|string|max:500'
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
            
            // Update challenge in database
            DB::table('challenges')
                ->where('id', $request->challenge_id)
                ->update([
                    'status' => $request->status,
                    'updated_at' => now()
                ]);

            $challenge = DB::table('challenges')
                ->join('users as challenger', 'challenges.challenger_id', '=', 'challenger.id')
                ->join('users as challenged', 'challenges.challenged_id', '=', 'challenged.id')
                ->where('challenges.id', $request->challenge_id)
                ->select('challenges.*', 
                        'challenger.nickname as challenger_nickname',
                        'challenged.nickname as challenged_nickname')
                ->first();

            // Broadcast challenge update
            broadcast(new ChallengeUpdate($challenge));

            // Send notification to the other party
            $otherUserId = $challenge->challenger_id == $user->id ? 
                          $challenge->challenged_id : $challenge->challenger_id;

            $notificationData = [
                'challenge_id' => $request->challenge_id,
                'status' => $request->status,
                'message' => $request->message
            ];

            broadcast(new NotificationSent([
                'user_id' => $otherUserId,
                'sender_id' => $user->id,
                'title' => 'Challenge Update',
                'message' => $request->message ?? "Challenge status updated to {$request->status}",
                'type' => 'challenge',
                'data' => json_encode($notificationData),
                'status' => 'unread',
                'created_at' => now()
            ]));

            return response()->json([
                'success' => true,
                'data' => [
                    'challenge' => $challenge
                ]
            ]);

        } catch (\Exception $e) {
            Log::error('Challenge update failed: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Challenge update failed'
            ], 500);
        }
    }

    /**
     * Update tournament status
     */
    public function updateTournament(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'tournament_id' => 'required|exists:tournaments,id',
            'status' => 'required|in:upcoming,active,completed,cancelled',
            'message' => 'nullable|string|max:500'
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
            
            // Update tournament in database
            DB::table('tournaments')
                ->where('id', $request->tournament_id)
                ->update([
                    'status' => $request->status,
                    'updated_at' => now()
                ]);

            $tournament = DB::table('tournaments')
                ->join('users', 'tournaments.organizer_id', '=', 'users.id')
                ->where('tournaments.id', $request->tournament_id)
                ->select('tournaments.*', 'users.nickname as organizer_nickname')
                ->first();

            // Get all participants
            $participants = DB::table('tournament_participants')
                ->where('tournament_id', $request->tournament_id)
                ->pluck('user_id');

            // Broadcast tournament update
            broadcast(new TournamentUpdate($tournament));

            // Send notification to all participants
            foreach ($participants as $participantId) {
                if ($participantId != $user->id) {
                    $notificationData = [
                        'tournament_id' => $request->tournament_id,
                        'status' => $request->status,
                        'message' => $request->message
                    ];

                    broadcast(new NotificationSent([
                        'user_id' => $participantId,
                        'sender_id' => $user->id,
                        'title' => 'Tournament Update',
                        'message' => $request->message ?? "Tournament status updated to {$request->status}",
                        'type' => 'tournament',
                        'data' => json_encode($notificationData),
                        'status' => 'unread',
                        'created_at' => now()
                    ]));
                }
            }

            return response()->json([
                'success' => true,
                'data' => [
                    'tournament' => $tournament
                ]
            ]);

        } catch (\Exception $e) {
            Log::error('Tournament update failed: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Tournament update failed'
            ], 500);
        }
    }

    /**
     * Get nearby players
     */
    public function getNearbyPlayers(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'latitude' => 'required|numeric|between:-90,90',
            'longitude' => 'required|numeric|between:-180,180',
            'radius' => 'nullable|numeric|min:0.1|max:50' // in kilometers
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
            $radius = $request->get('radius', 5); // Default 5km radius

            // Get nearby players using Haversine formula
            $nearbyPlayers = DB::select("
                SELECT 
                    id, nickname, avatar, latitude, longitude,
                    (6371 * acos(cos(radians(?)) * cos(radians(latitude)) * 
                    cos(radians(longitude) - radians(?)) + sin(radians(?)) * 
                    sin(radians(latitude)))) AS distance
                FROM users 
                WHERE id != ? 
                AND latitude IS NOT NULL 
                AND longitude IS NOT NULL
                AND last_location_update > DATE_SUB(NOW(), INTERVAL 1 HOUR)
                HAVING distance < ?
                ORDER BY distance
                LIMIT 50
            ", [$request->latitude, $request->longitude, $request->latitude, $user->id, $radius]);

            return response()->json([
                'success' => true,
                'data' => [
                    'players' => $nearbyPlayers,
                    'user_location' => [
                        'latitude' => $request->latitude,
                        'longitude' => $request->longitude
                    ],
                    'radius' => $radius
                ]
            ]);

        } catch (\Exception $e) {
            Log::error('Nearby players fetch failed: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Failed to fetch nearby players'
            ], 500);
        }
    }

    /**
     * Mark notification as read
     */
    public function markNotificationAsRead(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'notification_id' => 'required|exists:notifications,id'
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
            
            // Update notification status
            DB::table('notifications')
                ->where('id', $request->notification_id)
                ->where('user_id', $user->id)
                ->update([
                    'status' => 'read',
                    'read_at' => now(),
                    'updated_at' => now()
                ]);

            return response()->json([
                'success' => true,
                'message' => 'Notification marked as read'
            ]);

        } catch (\Exception $e) {
            Log::error('Notification read update failed: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Failed to mark notification as read'
            ], 500);
        }
    }

    /**
     * Get WebSocket connection status
     */
    public function getConnectionStatus()
    {
        try {
            $user = auth()->user();
            
            // Get user's last activity
            $lastActivity = DB::table('users')
                ->where('id', $user->id)
                ->value('last_activity');

            return response()->json([
                'success' => true,
                'data' => [
                    'connected' => true,
                    'user_id' => $user->id,
                    'last_activity' => $lastActivity,
                    'server_time' => now()->toISOString()
                ]
            ]);

        } catch (\Exception $e) {
            Log::error('Connection status check failed: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Failed to get connection status'
            ], 500);
        }
    }
}
