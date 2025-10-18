<?php

namespace App\Services;

use App\Models\Notification;
use App\Models\NotificationSettings;
use App\Models\User;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Queue;
use App\Jobs\SendPushNotification;
use App\Jobs\SendEmailNotification;
use App\Jobs\SendSmsNotification;

class PushNotificationService
{
    /**
     * Send notification to a single user
     */
    public function sendNotification(
        string $userId,
        string $type,
        string $title,
        string $message,
        array $data = [],
        string $priority = 'medium',
        array $channels = ['push', 'in_app'],
        ?string $scheduledAt = null,
        ?string $imageUrl = null,
        ?string $actionUrl = null,
        ?string $expiresAt = null
    ): Notification {
        $user = User::findOrFail($userId);
        $settings = $this->getUserNotificationSettings($userId);

        // Check if user has notifications enabled for this type
        if (!$this->isNotificationTypeEnabled($settings, $type)) {
            throw new \Exception("Notification type '{$type}' is disabled for user");
        }

        // Check quiet hours
        if ($this->isInQuietHours($settings)) {
            // Schedule for after quiet hours
            $scheduledAt = $this->getNextAvailableTime($settings);
        }

        $notification = Notification::create([
            'user_id' => $userId,
            'type' => $type,
            'title' => $title,
            'message' => $message,
            'data' => $data,
            'priority' => $priority,
            'channels' => $channels,
            'scheduled_at' => $scheduledAt,
            'image_url' => $imageUrl,
            'action_url' => $actionUrl,
            'expires_at' => $expiresAt,
            'is_sent' => false,
            'is_read' => false
        ]);

        // Send immediately if not scheduled
        if (!$scheduledAt) {
            $this->processNotification($notification, $settings);
        }

        return $notification;
    }

    /**
     * Send bulk notifications to multiple users
     */
    public function sendBulkNotifications(
        array $userIds,
        string $type,
        string $title,
        string $message,
        array $data = [],
        string $priority = 'medium',
        array $channels = ['push', 'in_app'],
        ?string $scheduledAt = null,
        ?string $imageUrl = null,
        ?string $actionUrl = null,
        ?string $expiresAt = null
    ): array {
        $results = [
            'successful' => 0,
            'failed' => 0,
            'errors' => []
        ];

        foreach ($userIds as $userId) {
            try {
                $this->sendNotification(
                    $userId,
                    $type,
                    $title,
                    $message,
                    $data,
                    $priority,
                    $channels,
                    $scheduledAt,
                    $imageUrl,
                    $actionUrl,
                    $expiresAt
                );
                $results['successful']++;
            } catch (\Exception $e) {
                $results['failed']++;
                $results['errors'][] = [
                    'user_id' => $userId,
                    'error' => $e->getMessage()
                ];
            }
        }

        return $results;
    }

    /**
     * Process a notification (send through enabled channels)
     */
    private function processNotification(Notification $notification, NotificationSettings $settings): void
    {
        $channels = $notification->channels;
        $sentChannels = [];

        foreach ($channels as $channel) {
            try {
                switch ($channel) {
                    case 'push':
                        if ($settings->push_enabled) {
                            $this->sendPushNotification($notification);
                            $sentChannels[] = 'push';
                        }
                        break;

                    case 'email':
                        if ($settings->email_enabled) {
                            $this->sendEmailNotification($notification);
                            $sentChannels[] = 'email';
                        }
                        break;

                    case 'sms':
                        if ($settings->sms_enabled) {
                            $this->sendSmsNotification($notification);
                            $sentChannels[] = 'sms';
                        }
                        break;

                    case 'in_app':
                        if ($settings->in_app_enabled) {
                            // In-app notifications are automatically created
                            $sentChannels[] = 'in_app';
                        }
                        break;
                }
            } catch (\Exception $e) {
                Log::error("Failed to send notification via {$channel}", [
                    'notification_id' => $notification->id,
                    'user_id' => $notification->user_id,
                    'error' => $e->getMessage()
                ]);
            }
        }

        // Update notification status
        $notification->update([
            'is_sent' => true,
            'sent_at' => now(),
            'sent_channels' => $sentChannels
        ]);
    }

    /**
     * Send push notification
     */
    private function sendPushNotification(Notification $notification): void
    {
        $user = $notification->user;
        
        // Get user's FCM tokens
        $fcmTokens = $user->fcmTokens()->where('is_active', true)->pluck('token')->toArray();

        if (empty($fcmTokens)) {
            throw new \Exception('No active FCM tokens found for user');
        }

        $payload = [
            'registration_ids' => $fcmTokens,
            'notification' => [
                'title' => $notification->title,
                'body' => $notification->message,
                'icon' => '/icons/notification-icon.png',
                'sound' => 'default',
                'click_action' => $notification->action_url ?? '/notifications'
            ],
            'data' => array_merge($notification->data, [
                'notification_id' => $notification->id,
                'type' => $notification->type,
                'priority' => $notification->priority
            ]),
            'priority' => $this->getFcmPriority($notification->priority)
        ];

        if ($notification->image_url) {
            $payload['notification']['image'] = $notification->image_url;
        }

        // Send to FCM
        $this->sendToFCM($payload);
    }

    /**
     * Send email notification
     */
    private function sendEmailNotification(Notification $notification): void
    {
        $user = $notification->user;
        
        Mail::to($user->email)->send(new \App\Mail\NotificationMail($notification));
    }

    /**
     * Send SMS notification
     */
    private function sendSmsNotification(Notification $notification): void
    {
        $user = $notification->user;
        
        // Use SMS service (e.g., Twilio, AWS SNS)
        // This would integrate with your SMS provider
        $this->sendSMS($user->phone, $notification->message);
    }

    /**
     * Get user notification settings
     */
    private function getUserNotificationSettings(string $userId): NotificationSettings
    {
        $settings = NotificationSettings::where('user_id', $userId)->first();

        if (!$settings) {
            // Create default settings
            $settings = NotificationSettings::create([
                'user_id' => $userId,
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

        return $settings;
    }

    /**
     * Check if notification type is enabled for user
     */
    private function isNotificationTypeEnabled(NotificationSettings $settings, string $type): bool
    {
        return match($type) {
            'challenge' => $settings->challenge_notifications,
            'win' => $settings->win_notifications,
            'message' => $settings->message_notifications,
            'social' => $settings->social_notifications,
            'system' => $settings->system_notifications,
            'promotion' => $settings->promotion_notifications,
            'reminder' => $settings->reminder_notifications,
            'achievement' => $settings->achievement_notifications,
            default => true
        };
    }

    /**
     * Check if current time is in quiet hours
     */
    private function isInQuietHours(NotificationSettings $settings): bool
    {
        if (!$settings->quiet_hours_enabled) {
            return false;
        }

        $now = now()->setTimezone($settings->timezone);
        $currentTime = $now->format('H:i');
        $startTime = $settings->quiet_hours_start;
        $endTime = $settings->quiet_hours_end;

        // Handle overnight quiet hours (e.g., 22:00 to 08:00)
        if ($startTime > $endTime) {
            return $currentTime >= $startTime || $currentTime <= $endTime;
        }

        // Handle same-day quiet hours (e.g., 12:00 to 14:00)
        return $currentTime >= $startTime && $currentTime <= $endTime;
    }

    /**
     * Get next available time after quiet hours
     */
    private function getNextAvailableTime(NotificationSettings $settings): string
    {
        $now = now()->setTimezone($settings->timezone);
        $endTime = $settings->quiet_hours_end;

        // If quiet hours end tomorrow
        if ($settings->quiet_hours_start > $settings->quiet_hours_end) {
            $tomorrow = $now->copy()->addDay();
            return $tomorrow->setTimeFromTimeString($endTime)->toDateTimeString();
        }

        // If quiet hours end today
        $today = $now->copy()->setTimeFromTimeString($endTime);
        return $today->isFuture() ? $today->toDateTimeString() : $today->addDay()->toDateTimeString();
    }

    /**
     * Get FCM priority based on notification priority
     */
    private function getFcmPriority(string $priority): string
    {
        return match($priority) {
            'urgent', 'high' => 'high',
            'medium', 'low' => 'normal',
            default => 'normal'
        };
    }

    /**
     * Send to FCM
     */
    private function sendToFCM(array $payload): void
    {
        $serverKey = config('services.fcm.server_key');
        
        $headers = [
            'Authorization: key=' . $serverKey,
            'Content-Type: application/json'
        ];

        $ch = curl_init();
        curl_setopt($ch, CURLOPT_URL, 'https://fcm.googleapis.com/fcm/send');
        curl_setopt($ch, CURLOPT_POST, true);
        curl_setopt($ch, CURLOPT_HTTPHEADER, $headers);
        curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
        curl_setopt($ch, CURLOPT_SSL_VERIFYPEER, false);
        curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($payload));

        $response = curl_exec($ch);
        $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
        curl_close($ch);

        if ($httpCode !== 200) {
            throw new \Exception("FCM request failed with HTTP code: {$httpCode}");
        }

        $result = json_decode($response, true);
        
        if (isset($result['failure']) && $result['failure'] > 0) {
            Log::warning('FCM notification failures', [
                'payload' => $payload,
                'response' => $result
            ]);
        }
    }

    /**
     * Send SMS
     */
    private function sendSMS(string $phone, string $message): void
    {
        // Implement SMS sending logic here
        // This would integrate with your SMS provider (Twilio, AWS SNS, etc.)
        
        Log::info('SMS notification sent', [
            'phone' => $phone,
            'message' => $message
        ]);
    }

    /**
     * Process scheduled notifications
     */
    public function processScheduledNotifications(): void
    {
        $scheduledNotifications = Notification::where('scheduled_at', '<=', now())
            ->where('is_sent', false)
            ->where(function($query) {
                $query->whereNull('expires_at')
                      ->orWhere('expires_at', '>', now());
            })
            ->get();

        foreach ($scheduledNotifications as $notification) {
            try {
                $settings = $this->getUserNotificationSettings($notification->user_id);
                $this->processNotification($notification, $settings);
            } catch (\Exception $e) {
                Log::error('Failed to process scheduled notification', [
                    'notification_id' => $notification->id,
                    'error' => $e->getMessage()
                ]);
            }
        }
    }

    /**
     * Clean up expired notifications
     */
    public function cleanupExpiredNotifications(): void
    {
        Notification::where('expires_at', '<', now())
            ->where('is_sent', false)
            ->delete();
    }
}
