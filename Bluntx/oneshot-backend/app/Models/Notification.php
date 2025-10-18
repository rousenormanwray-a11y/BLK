<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Notification extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'type',
        'title',
        'message',
        'data',
        'priority',
        'channels',
        'scheduled_at',
        'sent_at',
        'expires_at',
        'is_sent',
        'is_read',
        'image_url',
        'action_url',
        'sent_channels'
    ];

    protected $casts = [
        'data' => 'array',
        'channels' => 'array',
        'sent_channels' => 'array',
        'scheduled_at' => 'datetime',
        'sent_at' => 'datetime',
        'expires_at' => 'datetime',
        'is_sent' => 'boolean',
        'is_read' => 'boolean'
    ];

    /**
     * Get the user that owns the notification
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /**
     * Scope for unread notifications
     */
    public function scopeUnread($query)
    {
        return $query->where('is_read', false);
    }

    /**
     * Scope for sent notifications
     */
    public function scopeSent($query)
    {
        return $query->where('is_sent', true);
    }

    /**
     * Scope for scheduled notifications
     */
    public function scopeScheduled($query)
    {
        return $query->whereNotNull('scheduled_at')->where('is_sent', false);
    }

    /**
     * Scope for expired notifications
     */
    public function scopeExpired($query)
    {
        return $query->where('expires_at', '<', now());
    }

    /**
     * Scope for notifications by type
     */
    public function scopeByType($query, string $type)
    {
        return $query->where('type', $type);
    }

    /**
     * Scope for notifications by priority
     */
    public function scopeByPriority($query, string $priority)
    {
        return $query->where('priority', $priority);
    }

    /**
     * Scope for high priority notifications
     */
    public function scopeHighPriority($query)
    {
        return $query->whereIn('priority', ['high', 'urgent']);
    }

    /**
     * Get notification age in minutes
     */
    public function getAgeInMinutesAttribute(): int
    {
        return $this->created_at->diffInMinutes(now());
    }

    /**
     * Get notification age in hours
     */
    public function getAgeInHoursAttribute(): int
    {
        return $this->created_at->diffInHours(now());
    }

    /**
     * Check if notification is recent (within last hour)
     */
    public function isRecent(): bool
    {
        return $this->age_in_hours < 1;
    }

    /**
     * Check if notification is expired
     */
    public function isExpired(): bool
    {
        return $this->expires_at && $this->expires_at->isPast();
    }

    /**
     * Check if notification is scheduled
     */
    public function isScheduled(): bool
    {
        return $this->scheduled_at && !$this->is_sent;
    }

    /**
     * Get priority color for UI
     */
    public function getPriorityColorAttribute(): string
    {
        return match($this->priority) {
            'low' => 'green',
            'medium' => 'yellow',
            'high' => 'orange',
            'urgent' => 'red',
            default => 'gray'
        };
    }

    /**
     * Get type display name
     */
    public function getTypeDisplayNameAttribute(): string
    {
        return match($this->type) {
            'challenge' => 'Challenge',
            'win' => 'Win',
            'message' => 'Message',
            'social' => 'Social',
            'system' => 'System',
            'promotion' => 'Promotion',
            'reminder' => 'Reminder',
            'achievement' => 'Achievement',
            default => ucfirst($this->type)
        };
    }

    /**
     * Get priority display name
     */
    public function getPriorityDisplayNameAttribute(): string
    {
        return match($this->priority) {
            'low' => 'Low Priority',
            'medium' => 'Medium Priority',
            'high' => 'High Priority',
            'urgent' => 'Urgent',
            default => ucfirst($this->priority)
        };
    }

    /**
     * Get type icon
     */
    public function getTypeIconAttribute(): string
    {
        return match($this->type) {
            'challenge' => 'target',
            'win' => 'trophy',
            'message' => 'message-square',
            'social' => 'user',
            'system' => 'settings',
            'promotion' => 'gift',
            'reminder' => 'clock',
            'achievement' => 'award',
            default => 'bell'
        };
    }

    /**
     * Get formatted channels
     */
    public function getFormattedChannelsAttribute(): string
    {
        return implode(', ', array_map('ucfirst', $this->channels));
    }

    /**
     * Get formatted sent channels
     */
    public function getFormattedSentChannelsAttribute(): string
    {
        if (empty($this->sent_channels)) {
            return 'None';
        }
        
        return implode(', ', array_map('ucfirst', $this->sent_channels));
    }

    /**
     * Get time ago string
     */
    public function getTimeAgoAttribute(): string
    {
        return $this->created_at->diffForHumans();
    }

    /**
     * Get status
     */
    public function getStatusAttribute(): string
    {
        if ($this->is_sent) {
            return 'sent';
        }
        
        if ($this->isScheduled()) {
            return 'scheduled';
        }
        
        if ($this->isExpired()) {
            return 'expired';
        }
        
        return 'pending';
    }

    /**
     * Get status display name
     */
    public function getStatusDisplayNameAttribute(): string
    {
        return match($this->status) {
            'sent' => 'Sent',
            'scheduled' => 'Scheduled',
            'expired' => 'Expired',
            'pending' => 'Pending',
            default => ucfirst($this->status)
        };
    }

    /**
     * Get status color
     */
    public function getStatusColorAttribute(): string
    {
        return match($this->status) {
            'sent' => 'green',
            'scheduled' => 'blue',
            'expired' => 'red',
            'pending' => 'yellow',
            default => 'gray'
        };
    }

    /**
     * Mark as read
     */
    public function markAsRead(): void
    {
        $this->update(['is_read' => true]);
    }

    /**
     * Mark as sent
     */
    public function markAsSent(array $sentChannels = []): void
    {
        $this->update([
            'is_sent' => true,
            'sent_at' => now(),
            'sent_channels' => $sentChannels
        ]);
    }

    /**
     * Get notification data by key
     */
    public function getData(string $key, $default = null)
    {
        return data_get($this->data, $key, $default);
    }

    /**
     * Set notification data
     */
    public function setData(string $key, $value): void
    {
        $data = $this->data ?? [];
        data_set($data, $key, $value);
        $this->update(['data' => $data]);
    }

    /**
     * Check if notification has specific channel
     */
    public function hasChannel(string $channel): bool
    {
        return in_array($channel, $this->channels);
    }

    /**
     * Check if notification was sent via specific channel
     */
    public function wasSentVia(string $channel): bool
    {
        return in_array($channel, $this->sent_channels ?? []);
    }
}