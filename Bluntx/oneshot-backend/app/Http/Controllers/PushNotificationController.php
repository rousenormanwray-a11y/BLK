<?php

namespace App\Http\Controllers;

use App\Models\Notification;
use App\Models\NotificationSettings;
use App\Models\User;
use App\Services\PushNotificationService;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Facades\DB;

class PushNotificationController extends Controller
{
    protected PushNotificationService $pushService;

    public function __construct(PushNotificationService $pushService)
    {
        $this->pushService = $pushService;
    }

    /**
     * Get user notifications
     */
    public function index(Request $request): JsonResponse
    {
        $query = Notification::where('user_id', auth()->id());

        // Apply filters
        if ($request->has('type')) {
            $query->where('type', $request->type);
        }

        if ($request->has('is_read')) {
            $query->where('is_read', $request->boolean('is_read'));
        }

        if ($request->has('is_sent')) {
            $query->where('is_sent', $request->boolean('is_sent'));
        }

        if ($request->has('search')) {
            $search = $request->search;
            $query->where(function($q) use ($search) {
                $q->where('title', 'like', "%{$search}%")
                  ->orWhere('message', 'like', "%{$search}%");
            });
        }

        // Apply sorting
        $sortBy = $request->get('sort_by', 'created_at');
        $sortOrder = $request->get('sort_order', 'desc');
        $query->orderBy($sortBy, $sortOrder);

        $notifications = $query->paginate($request->get('per_page', 15));

        return response()->json([
            'success' => true,
            'data' => $notifications
        ]);
    }

    /**
     * Get notification settings
     */
    public function getSettings(): JsonResponse
    {
        $settings = NotificationSettings::where('user_id', auth()->id())->first();

        if (!$settings) {
            // Create default settings
            $settings = NotificationSettings::create([
                'user_id' => auth()->id(),
                'challenge_notifications' => true,
                'win_notifications' => true,
                'message_notifications' => true,
                'social_notifications' => true,
                'system_notifications' => true,
                'promotion_notifications' => false,
                'reminder_notifications' => true,
                'achievement_notifications' => true,
                'push_enabled' => true,
                'email_enabled' => true,
                'sms_enabled' => false,
                'in_app_enabled' => true,
                'quiet_hours_enabled' => true,
                'quiet_hours_start' => '22:00',
                'quiet_hours_end' => '08:00',
                'timezone' => 'Africa/Lagos',
                'language' => 'en',
                'sound_enabled' => true,
                'vibration_enabled' => true,
                'badge_enabled' => true
            ]);
        }

        return response()->json([
            'success' => true,
            'data' => $settings
        ]);
    }

    /**
     * Update notification settings
     */
    public function updateSettings(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'challenge_notifications' => 'boolean',
            'win_notifications' => 'boolean',
            'message_notifications' => 'boolean',
            'social_notifications' => 'boolean',
            'system_notifications' => 'boolean',
            'promotion_notifications' => 'boolean',
            'reminder_notifications' => 'boolean',
            'achievement_notifications' => 'boolean',
            'push_enabled' => 'boolean',
            'email_enabled' => 'boolean',
            'sms_enabled' => 'boolean',
            'in_app_enabled' => 'boolean',
            'quiet_hours_enabled' => 'boolean',
            'quiet_hours_start' => 'date_format:H:i',
            'quiet_hours_end' => 'date_format:H:i',
            'timezone' => 'string|max:50',
            'language' => 'string|max:10',
            'sound_enabled' => 'boolean',
            'vibration_enabled' => 'boolean',
            'badge_enabled' => 'boolean'
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        $settings = NotificationSettings::where('user_id', auth()->id())->first();

        if (!$settings) {
            $settings = new NotificationSettings();
            $settings->user_id = auth()->id();
        }

        $settings->fill($request->all());
        $settings->save();

        return response()->json([
            'success' => true,
            'message' => 'Settings updated successfully',
            'data' => $settings
        ]);
    }

    /**
     * Mark notification as read
     */
    public function markAsRead(string $id): JsonResponse
    {
        $notification = Notification::where('id', $id)
            ->where('user_id', auth()->id())
            ->firstOrFail();

        $notification->update(['is_read' => true]);

        return response()->json([
            'success' => true,
            'message' => 'Notification marked as read'
        ]);
    }

    /**
     * Mark all notifications as read
     */
    public function markAllAsRead(): JsonResponse
    {
        Notification::where('user_id', auth()->id())
            ->where('is_read', false)
            ->update(['is_read' => true]);

        return response()->json([
            'success' => true,
            'message' => 'All notifications marked as read'
        ]);
    }

    /**
     * Delete notification
     */
    public function destroy(string $id): JsonResponse
    {
        $notification = Notification::where('id', $id)
            ->where('user_id', auth()->id())
            ->firstOrFail();

        $notification->delete();

        return response()->json([
            'success' => true,
            'message' => 'Notification deleted successfully'
        ]);
    }

    /**
     * Send notification to user
     */
    public function sendNotification(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'user_id' => 'required|exists:users,id',
            'type' => 'required|in:challenge,win,message,social,system,promotion,reminder,achievement',
            'title' => 'required|string|max:255',
            'message' => 'required|string|max:1000',
            'data' => 'nullable|array',
            'priority' => 'required|in:low,medium,high,urgent',
            'channels' => 'required|array',
            'channels.*' => 'in:push,email,sms,in_app',
            'scheduled_at' => 'nullable|date|after:now',
            'image_url' => 'nullable|url',
            'action_url' => 'nullable|string|max:500',
            'expires_at' => 'nullable|date|after:now'
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        try {
            $notification = $this->pushService->sendNotification(
                $request->user_id,
                $request->type,
                $request->title,
                $request->message,
                $request->data ?? [],
                $request->priority,
                $request->channels,
                $request->scheduled_at,
                $request->image_url,
                $request->action_url,
                $request->expires_at
            );

            return response()->json([
                'success' => true,
                'message' => 'Notification sent successfully',
                'data' => $notification
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to send notification',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Send bulk notifications
     */
    public function sendBulkNotifications(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'user_ids' => 'required|array|min:1',
            'user_ids.*' => 'exists:users,id',
            'type' => 'required|in:challenge,win,message,social,system,promotion,reminder,achievement',
            'title' => 'required|string|max:255',
            'message' => 'required|string|max:1000',
            'data' => 'nullable|array',
            'priority' => 'required|in:low,medium,high,urgent',
            'channels' => 'required|array',
            'channels.*' => 'in:push,email,sms,in_app',
            'scheduled_at' => 'nullable|date|after:now',
            'image_url' => 'nullable|url',
            'action_url' => 'nullable|string|max:500',
            'expires_at' => 'nullable|date|after:now'
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        try {
            $results = $this->pushService->sendBulkNotifications(
                $request->user_ids,
                $request->type,
                $request->title,
                $request->message,
                $request->data ?? [],
                $request->priority,
                $request->channels,
                $request->scheduled_at,
                $request->image_url,
                $request->action_url,
                $request->expires_at
            );

            return response()->json([
                'success' => true,
                'message' => 'Bulk notifications sent successfully',
                'data' => $results
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to send bulk notifications',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Get notification statistics
     */
    public function getStats(): JsonResponse
    {
        $userId = auth()->id();

        $stats = [
            'total_notifications' => Notification::where('user_id', $userId)->count(),
            'unread_notifications' => Notification::where('user_id', $userId)->where('is_read', false)->count(),
            'sent_notifications' => Notification::where('user_id', $userId)->where('is_sent', true)->count(),
            'scheduled_notifications' => Notification::where('user_id', $userId)
                ->whereNotNull('scheduled_at')
                ->where('is_sent', false)
                ->count(),
            'notifications_by_type' => Notification::selectRaw('type, COUNT(*) as count')
                ->where('user_id', $userId)
                ->groupBy('type')
                ->pluck('count', 'type'),
            'notifications_by_priority' => Notification::selectRaw('priority, COUNT(*) as count')
                ->where('user_id', $userId)
                ->groupBy('priority')
                ->pluck('count', 'priority'),
            'notifications_this_week' => Notification::where('user_id', $userId)
                ->where('created_at', '>=', now()->subWeek())
                ->count(),
            'notifications_last_week' => Notification::where('user_id', $userId)
                ->whereBetween('created_at', [now()->subWeeks(2), now()->subWeek()])
                ->count()
        ];

        return response()->json([
            'success' => true,
            'data' => $stats
        ]);
    }

    /**
     * Test notification
     */
    public function testNotification(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'type' => 'required|in:challenge,win,message,social,system,promotion,reminder,achievement',
            'channels' => 'required|array',
            'channels.*' => 'in:push,email,sms,in_app'
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        try {
            $notification = $this->pushService->sendNotification(
                auth()->id(),
                $request->type,
                'Test Notification',
                'This is a test notification to verify your notification settings.',
                [],
                'medium',
                $request->channels
            );

            return response()->json([
                'success' => true,
                'message' => 'Test notification sent successfully',
                'data' => $notification
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to send test notification',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Get notification templates
     */
    public function getTemplates(): JsonResponse
    {
        $templates = [
            'challenge' => [
                'title' => 'New Challenge Received!',
                'message' => '{challenger_nickname} has challenged you to a ₦{stake_amount} match at {venue_name}',
                'variables' => ['challenger_nickname', 'stake_amount', 'venue_name']
            ],
            'win' => [
                'title' => 'Congratulations! You Won!',
                'message' => 'You defeated {opponent_nickname} and won ₦{win_amount}! Your win streak is now {win_streak}!',
                'variables' => ['opponent_nickname', 'win_amount', 'win_streak']
            ],
            'message' => [
                'title' => 'New Message',
                'message' => '{sender_nickname} sent you a message: {message_preview}',
                'variables' => ['sender_nickname', 'message_preview']
            ],
            'social' => [
                'title' => 'New Follower',
                'message' => '{follower_nickname} has started following you!',
                'variables' => ['follower_nickname']
            ],
            'achievement' => [
                'title' => 'Achievement Unlocked!',
                'message' => 'You\'ve earned the "{achievement_name}" badge!',
                'variables' => ['achievement_name']
            ],
            'reminder' => [
                'title' => 'Match Reminder',
                'message' => 'Your match against {opponent_nickname} starts in {time_remaining} at {venue_name}',
                'variables' => ['opponent_nickname', 'time_remaining', 'venue_name']
            ]
        ];

        return response()->json([
            'success' => true,
            'data' => $templates
        ]);
    }
}
