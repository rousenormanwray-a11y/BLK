<?php

namespace App\Http\Controllers;

use App\Models\Notification;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Facades\DB;

class NotificationController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $user = $request->user();
        $type = $request->get('type'); // all, unread, read
        $limit = $request->get('limit', 20);
        $offset = $request->get('offset', 0);

        $query = Notification::where('user_id', $user->id);

        if ($type === 'unread') {
            $query->where('is_read', false);
        } elseif ($type === 'read') {
            $query->where('is_read', true);
        }

        $notifications = $query->orderBy('created_at', 'desc')
            ->limit($limit)
            ->offset($offset)
            ->get()
            ->map(function ($notification) {
                return [
                    'id' => $notification->id,
                    'type' => $notification->type,
                    'title' => $notification->title,
                    'message' => $notification->message,
                    'data' => $notification->data,
                    'is_read' => $notification->is_read,
                    'created_at' => $notification->created_at,
                    'read_at' => $notification->read_at,
                ];
            });

        $unreadCount = Notification::where('user_id', $user->id)
            ->where('is_read', false)
            ->count();

        return response()->json([
            'success' => true,
            'data' => [
                'notifications' => $notifications,
                'unread_count' => $unreadCount,
                'pagination' => [
                    'limit' => $limit,
                    'offset' => $offset,
                    'has_more' => $notifications->count() === $limit,
                ]
            ]
        ]);
    }

    public function markAsRead(Request $request, int $notificationId): JsonResponse
    {
        $user = $request->user();
        $notification = Notification::where('user_id', $user->id)
            ->where('id', $notificationId)
            ->first();

        if (!$notification) {
            return response()->json([
                'success' => false,
                'message' => 'Notification not found'
            ], 404);
        }

        $notification->update([
            'is_read' => true,
            'read_at' => now(),
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Notification marked as read',
            'data' => $notification
        ]);
    }

    public function markAllAsRead(Request $request): JsonResponse
    {
        $user = $request->user();
        
        $updated = Notification::where('user_id', $user->id)
            ->where('is_read', false)
            ->update([
                'is_read' => true,
                'read_at' => now(),
            ]);

        return response()->json([
            'success' => true,
            'message' => "Marked {$updated} notifications as read",
            'data' => [
                'updated_count' => $updated
            ]
        ]);
    }

    public function delete(Request $request, int $notificationId): JsonResponse
    {
        $user = $request->user();
        $notification = Notification::where('user_id', $user->id)
            ->where('id', $notificationId)
            ->first();

        if (!$notification) {
            return response()->json([
                'success' => false,
                'message' => 'Notification not found'
            ], 404);
        }

        $notification->delete();

        return response()->json([
            'success' => true,
            'message' => 'Notification deleted successfully'
        ]);
    }

    public function getUnreadCount(Request $request): JsonResponse
    {
        $user = $request->user();
        $count = Notification::where('user_id', $user->id)
            ->where('is_read', false)
            ->count();

        return response()->json([
            'success' => true,
            'data' => [
                'unread_count' => $count
            ]
        ]);
    }

    public function getSettings(Request $request): JsonResponse
    {
        $user = $request->user();
        
        // Get user notification preferences
        $settings = [
            'push_notifications' => $user->push_notifications_enabled ?? true,
            'email_notifications' => $user->email_notifications_enabled ?? true,
            'challenge_notifications' => $user->challenge_notifications_enabled ?? true,
            'tournament_notifications' => $user->tournament_notifications_enabled ?? true,
            'friend_notifications' => $user->friend_notifications_enabled ?? true,
            'achievement_notifications' => $user->achievement_notifications_enabled ?? true,
            'marketing_notifications' => $user->marketing_notifications_enabled ?? false,
        ];

        return response()->json([
            'success' => true,
            'data' => $settings
        ]);
    }

    public function updateSettings(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'push_notifications' => 'boolean',
            'email_notifications' => 'boolean',
            'challenge_notifications' => 'boolean',
            'tournament_notifications' => 'boolean',
            'friend_notifications' => 'boolean',
            'achievement_notifications' => 'boolean',
            'marketing_notifications' => 'boolean',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        $user = $request->user();
        $settings = $request->only([
            'push_notifications_enabled',
            'email_notifications_enabled',
            'challenge_notifications_enabled',
            'tournament_notifications_enabled',
            'friend_notifications_enabled',
            'achievement_notifications_enabled',
            'marketing_notifications_enabled',
        ]);

        // Map the request keys to database column names
        $updateData = [];
        foreach ($settings as $key => $value) {
            if ($request->has($key)) {
                $updateData[str_replace('_enabled', '_enabled', $key)] = $value;
            }
        }

        $user->update($updateData);

        return response()->json([
            'success' => true,
            'message' => 'Notification settings updated successfully',
            'data' => $settings
        ]);
    }

    public function sendTestNotification(Request $request): JsonResponse
    {
        $user = $request->user();
        
        $notification = Notification::create([
            'user_id' => $user->id,
            'type' => 'test',
            'title' => 'Test Notification',
            'message' => 'This is a test notification to verify your notification settings.',
            'data' => ['test' => true],
            'is_read' => false,
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Test notification sent successfully',
            'data' => $notification
        ]);
    }

    // Admin methods for notification management
    public function getTemplates(Request $request): JsonResponse
    {
        // Mock template data - in a real app, this would come from a templates table
        $templates = [
            [
                'id' => 1,
                'name' => 'Challenge Invitation',
                'type' => 'challenge',
                'subject' => 'New Challenge Invitation',
                'body' => 'You have been invited to a challenge by {{challenger_name}}',
                'variables' => ['challenger_name', 'stake_amount', 'game_type'],
                'is_active' => true,
                'created_at' => now(),
            ],
            [
                'id' => 2,
                'name' => 'Tournament Update',
                'type' => 'tournament',
                'subject' => 'Tournament Update',
                'body' => 'Your tournament "{{tournament_name}}" has been updated',
                'variables' => ['tournament_name', 'update_type'],
                'is_active' => true,
                'created_at' => now(),
            ],
        ];

        return response()->json([
            'success' => true,
            'data' => $templates
        ]);
    }

    public function getCampaigns(Request $request): JsonResponse
    {
        // Mock campaign data
        $campaigns = [
            [
                'id' => 1,
                'name' => 'Welcome Campaign',
                'type' => 'marketing',
                'status' => 'active',
                'target_audience' => 'new_users',
                'scheduled_at' => now()->addDays(1),
                'sent_count' => 0,
                'delivered_count' => 0,
                'opened_count' => 0,
                'created_at' => now(),
            ],
        ];

        return response()->json([
            'success' => true,
            'data' => $campaigns
        ]);
    }

    public function getSegments(Request $request): JsonResponse
    {
        // Mock segment data
        $segments = [
            [
                'id' => 1,
                'name' => 'New Users',
                'description' => 'Users who joined in the last 7 days',
                'criteria' => ['created_at' => 'last_7_days'],
                'user_count' => 150,
                'created_at' => now(),
            ],
            [
                'id' => 2,
                'name' => 'Active Players',
                'description' => 'Users who have played in the last 30 days',
                'criteria' => ['last_activity' => 'last_30_days'],
                'user_count' => 1250,
                'created_at' => now(),
            ],
        ];

        return response()->json([
            'success' => true,
            'data' => $segments
        ]);
    }

    public function getAdminSettings(Request $request): JsonResponse
    {
        $settings = [
            'push_notifications_enabled' => true,
            'email_notifications_enabled' => true,
            'sms_notifications_enabled' => false,
            'default_notification_time' => '09:00',
            'max_notifications_per_day' => 5,
            'notification_cooldown_minutes' => 30,
        ];

        return response()->json([
            'success' => true,
            'data' => $settings
        ]);
    }
}
