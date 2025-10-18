<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Dispute extends Model
{
    use HasFactory;

    protected $fillable = [
        'type',
        'title',
        'description',
        'reporter_id',
        'reported_user_id',
        'match_id',
        'venue_id',
        'priority',
        'status',
        'admin_notes',
        'resolution',
        'assigned_admin_id',
        'escalation_reason',
        'escalated_at',
        'resolved_at'
    ];

    protected $casts = [
        'escalated_at' => 'datetime',
        'resolved_at' => 'datetime'
    ];

    /**
     * Get the user who reported the dispute
     */
    public function reporter(): BelongsTo
    {
        return $this->belongsTo(User::class, 'reporter_id');
    }

    /**
     * Get the user being reported
     */
    public function reportedUser(): BelongsTo
    {
        return $this->belongsTo(User::class, 'reported_user_id');
    }

    /**
     * Get the admin assigned to the dispute
     */
    public function assignedAdmin(): BelongsTo
    {
        return $this->belongsTo(User::class, 'assigned_admin_id');
    }

    /**
     * Get the match related to the dispute
     */
    public function match(): BelongsTo
    {
        return $this->belongsTo(PoolMatch::class);
    }

    /**
     * Get the venue related to the dispute
     */
    public function venue(): BelongsTo
    {
        return $this->belongsTo(Venue::class);
    }

    /**
     * Get evidence for the dispute
     */
    public function evidence(): HasMany
    {
        return $this->hasMany(DisputeEvidence::class);
    }

    /**
     * Scope for open disputes
     */
    public function scopeOpen($query)
    {
        return $query->where('status', 'open');
    }

    /**
     * Scope for under review disputes
     */
    public function scopeUnderReview($query)
    {
        return $query->where('status', 'under_review');
    }

    /**
     * Scope for resolved disputes
     */
    public function scopeResolved($query)
    {
        return $query->where('status', 'resolved');
    }

    /**
     * Scope for escalated disputes
     */
    public function scopeEscalated($query)
    {
        return $query->where('status', 'escalated');
    }

    /**
     * Scope for high priority disputes
     */
    public function scopeHighPriority($query)
    {
        return $query->whereIn('priority', ['high', 'urgent']);
    }

    /**
     * Scope for disputes by type
     */
    public function scopeByType($query, string $type)
    {
        return $query->where('type', $type);
    }

    /**
     * Get dispute age in hours
     */
    public function getAgeInHoursAttribute(): int
    {
        return $this->created_at->diffInHours(now());
    }

    /**
     * Get dispute age in days
     */
    public function getAgeInDaysAttribute(): int
    {
        return $this->created_at->diffInDays(now());
    }

    /**
     * Check if dispute is stale (older than 7 days)
     */
    public function isStale(): bool
    {
        return $this->age_in_days > 7;
    }

    /**
     * Get status color for UI
     */
    public function getStatusColorAttribute(): string
    {
        return match($this->status) {
            'open' => 'yellow',
            'under_review' => 'blue',
            'resolved' => 'green',
            'closed' => 'gray',
            'escalated' => 'red',
            default => 'gray'
        };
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
            'match_dispute' => 'Match Dispute',
            'payment_dispute' => 'Payment Dispute',
            'venue_dispute' => 'Venue Dispute',
            'user_conduct' => 'User Conduct',
            'technical_issue' => 'Technical Issue',
            'other' => 'Other',
            default => ucfirst(str_replace('_', ' ', $this->type))
        };
    }

    /**
     * Get status display name
     */
    public function getStatusDisplayNameAttribute(): string
    {
        return match($this->status) {
            'open' => 'Open',
            'under_review' => 'Under Review',
            'resolved' => 'Resolved',
            'closed' => 'Closed',
            'escalated' => 'Escalated',
            default => ucfirst($this->status)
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
     * Get resolution time in hours
     */
    public function getResolutionTimeInHoursAttribute(): ?int
    {
        if (!$this->resolved_at) {
            return null;
        }

        return $this->created_at->diffInHours($this->resolved_at);
    }

    /**
     * Get resolution time in days
     */
    public function getResolutionTimeInDaysAttribute(): ?float
    {
        if (!$this->resolved_at) {
            return null;
        }

        return round($this->created_at->diffInDays($this->resolved_at), 1);
    }

    /**
     * Check if dispute is overdue
     */
    public function isOverdue(): bool
    {
        $maxDays = match($this->priority) {
            'urgent' => 1,
            'high' => 3,
            'medium' => 7,
            'low' => 14,
            default => 7
        };

        return $this->age_in_days > $maxDays && !in_array($this->status, ['resolved', 'closed']);
    }

    /**
     * Get overdue days
     */
    public function getOverdueDaysAttribute(): int
    {
        if (!$this->isOverdue()) {
            return 0;
        }

        $maxDays = match($this->priority) {
            'urgent' => 1,
            'high' => 3,
            'medium' => 7,
            'low' => 14,
            default => 7
        };

        return max(0, $this->age_in_days - $maxDays);
    }

    /**
     * Mark dispute as resolved
     */
    public function markAsResolved(string $resolution = null, int $adminId = null): void
    {
        $this->update([
            'status' => 'resolved',
            'resolution' => $resolution,
            'resolved_at' => now(),
            'assigned_admin_id' => $adminId ?? $this->assigned_admin_id
        ]);
    }

    /**
     * Mark dispute as closed
     */
    public function markAsClosed(string $resolution = null, int $adminId = null): void
    {
        $this->update([
            'status' => 'closed',
            'resolution' => $resolution,
            'resolved_at' => now(),
            'assigned_admin_id' => $adminId ?? $this->assigned_admin_id
        ]);
    }

    /**
     * Escalate dispute
     */
    public function escalate(string $reason, int $adminId = null): void
    {
        $this->update([
            'status' => 'escalated',
            'escalation_reason' => $reason,
            'escalated_at' => now(),
            'assigned_admin_id' => $adminId ?? $this->assigned_admin_id
        ]);
    }

    /**
     * Assign dispute to admin
     */
    public function assignToAdmin(int $adminId): void
    {
        $this->update([
            'assigned_admin_id' => $adminId,
            'status' => 'under_review'
        ]);
    }

    /**
     * Add admin note
     */
    public function addAdminNote(string $note, int $adminId): void
    {
        $currentNotes = $this->admin_notes ?? '';
        $newNote = "[" . now()->format('Y-m-d H:i:s') . "] " . User::find($adminId)->nickname . ": " . $note;
        
        $this->update([
            'admin_notes' => $currentNotes ? $currentNotes . "\n\n" . $newNote : $newNote
        ]);
    }

    /**
     * Get evidence count by type
     */
    public function getEvidenceCountByType(): array
    {
        return $this->evidence()
            ->selectRaw('type, COUNT(*) as count')
            ->groupBy('type')
            ->pluck('count', 'type')
            ->toArray();
    }

    /**
     * Get total evidence size
     */
    public function getTotalEvidenceSizeAttribute(): int
    {
        return $this->evidence()->sum('file_size');
    }

    /**
     * Get formatted total evidence size
     */
    public function getFormattedTotalEvidenceSizeAttribute(): string
    {
        $bytes = $this->total_evidence_size;
        
        if ($bytes === 0) return '0 Bytes';
        
        $k = 1024;
        $sizes = ['Bytes', 'KB', 'MB', 'GB'];
        $i = floor(log($bytes) / log($k));
        
        return round($bytes / pow($k, $i), 2) . ' ' . $sizes[$i];
    }
}
