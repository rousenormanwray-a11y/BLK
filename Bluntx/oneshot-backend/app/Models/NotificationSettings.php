<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class NotificationSettings extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'challenge_notifications',
        'win_notifications',
        'message_notifications',
        'social_notifications',
        'system_notifications',
        'promotion_notifications',
        'reminder_notifications',
        'achievement_notifications',
        'push_enabled',
        'email_enabled',
        'sms_enabled',
        'in_app_enabled',
        'quiet_hours_enabled',
        'quiet_hours_start',
        'quiet_hours_end',
        'timezone',
        'language',
        'sound_enabled',
        'vibration_enabled',
        'badge_enabled'
    ];

    protected $casts = [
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
        'sound_enabled' => 'boolean',
        'vibration_enabled' => 'boolean',
        'badge_enabled' => 'boolean'
    ];

    /**
     * Get the user that owns the notification settings
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /**
     * Check if notification type is enabled
     */
    public function isNotificationTypeEnabled(string $type): bool
    {
        return match($type) {
            'challenge' => $this->challenge_notifications,
            'win' => $this->win_notifications,
            'message' => $this->message_notifications,
            'social' => $this->social_notifications,
            'system' => $this->system_notifications,
            'promotion' => $this->promotion_notifications,
            'reminder' => $this->reminder_notifications,
            'achievement' => $this->achievement_notifications,
            default => true
        };
    }

    /**
     * Check if channel is enabled
     */
    public function isChannelEnabled(string $channel): bool
    {
        return match($channel) {
            'push' => $this->push_enabled,
            'email' => $this->email_enabled,
            'sms' => $this->sms_enabled,
            'in_app' => $this->in_app_enabled,
            default => false
        };
    }

    /**
     * Check if current time is in quiet hours
     */
    public function isInQuietHours(): bool
    {
        if (!$this->quiet_hours_enabled) {
            return false;
        }

        $now = now()->setTimezone($this->timezone);
        $currentTime = $now->format('H:i');
        $startTime = $this->quiet_hours_start;
        $endTime = $this->quiet_hours_end;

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
    public function getNextAvailableTime(): \Carbon\Carbon
    {
        $now = now()->setTimezone($this->timezone);
        $endTime = $this->quiet_hours_end;

        // If quiet hours end tomorrow
        if ($this->quiet_hours_start > $this->quiet_hours_end) {
            $tomorrow = $now->copy()->addDay();
            return $tomorrow->setTimeFromTimeString($endTime);
        }

        // If quiet hours end today
        $today = $now->copy()->setTimeFromTimeString($endTime);
        return $today->isFuture() ? $today : $today->addDay();
    }

    /**
     * Get enabled notification types
     */
    public function getEnabledNotificationTypes(): array
    {
        $types = [];
        
        if ($this->challenge_notifications) $types[] = 'challenge';
        if ($this->win_notifications) $types[] = 'win';
        if ($this->message_notifications) $types[] = 'message';
        if ($this->social_notifications) $types[] = 'social';
        if ($this->system_notifications) $types[] = 'system';
        if ($this->promotion_notifications) $types[] = 'promotion';
        if ($this->reminder_notifications) $types[] = 'reminder';
        if ($this->achievement_notifications) $types[] = 'achievement';
        
        return $types;
    }

    /**
     * Get enabled channels
     */
    public function getEnabledChannels(): array
    {
        $channels = [];
        
        if ($this->push_enabled) $channels[] = 'push';
        if ($this->email_enabled) $channels[] = 'email';
        if ($this->sms_enabled) $channels[] = 'sms';
        if ($this->in_app_enabled) $channels[] = 'in_app';
        
        return $channels;
    }

    /**
     * Get quiet hours display
     */
    public function getQuietHoursDisplayAttribute(): string
    {
        if (!$this->quiet_hours_enabled) {
            return 'Disabled';
        }

        return "{$this->quiet_hours_start} - {$this->quiet_hours_end}";
    }

    /**
     * Get timezone display name
     */
    public function getTimezoneDisplayNameAttribute(): string
    {
        $timezones = [
            'Africa/Lagos' => 'West Africa Time (WAT)',
            'Africa/Cairo' => 'Eastern European Time (EET)',
            'Africa/Johannesburg' => 'South Africa Standard Time (SAST)',
            'Europe/London' => 'Greenwich Mean Time (GMT)',
            'America/New_York' => 'Eastern Time (ET)',
            'America/Los_Angeles' => 'Pacific Time (PT)',
            'Asia/Tokyo' => 'Japan Standard Time (JST)',
            'Asia/Shanghai' => 'China Standard Time (CST)',
            'Australia/Sydney' => 'Australian Eastern Time (AET)'
        ];

        return $timezones[$this->timezone] ?? $this->timezone;
    }

    /**
     * Get language display name
     */
    public function getLanguageDisplayNameAttribute(): string
    {
        $languages = [
            'en' => 'English',
            'fr' => 'French',
            'es' => 'Spanish',
            'de' => 'German',
            'it' => 'Italian',
            'pt' => 'Portuguese',
            'ru' => 'Russian',
            'ja' => 'Japanese',
            'ko' => 'Korean',
            'zh' => 'Chinese',
            'ar' => 'Arabic',
            'hi' => 'Hindi',
            'sw' => 'Swahili',
            'yo' => 'Yoruba',
            'ig' => 'Igbo',
            'ha' => 'Hausa'
        ];

        return $languages[$this->language] ?? $this->language;
    }

    /**
     * Enable notification type
     */
    public function enableNotificationType(string $type): void
    {
        $field = $type . '_notifications';
        
        if (in_array($field, $this->fillable)) {
            $this->update([$field => true]);
        }
    }

    /**
     * Disable notification type
     */
    public function disableNotificationType(string $type): void
    {
        $field = $type . '_notifications';
        
        if (in_array($field, $this->fillable)) {
            $this->update([$field => false]);
        }
    }

    /**
     * Enable channel
     */
    public function enableChannel(string $channel): void
    {
        $field = $channel . '_enabled';
        
        if (in_array($field, $this->fillable)) {
            $this->update([$field => true]);
        }
    }

    /**
     * Disable channel
     */
    public function disableChannel(string $channel): void
    {
        $field = $channel . '_enabled';
        
        if (in_array($field, $this->fillable)) {
            $this->update([$field => false]);
        }
    }

    /**
     * Reset to default settings
     */
    public function resetToDefaults(): void
    {
        $this->update([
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

    /**
     * Get settings summary
     */
    public function getSettingsSummary(): array
    {
        return [
            'enabled_types' => $this->getEnabledNotificationTypes(),
            'enabled_channels' => $this->getEnabledChannels(),
            'quiet_hours' => $this->quiet_hours_display,
            'timezone' => $this->timezone_display_name,
            'language' => $this->language_display_name,
            'sound_enabled' => $this->sound_enabled,
            'vibration_enabled' => $this->vibration_enabled,
            'badge_enabled' => $this->badge_enabled
        ];
    }
}
