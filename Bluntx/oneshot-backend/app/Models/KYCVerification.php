<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class KYCVerification extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'status',
        'type',
        'level',
        'documents',
        'personal_info',
        'business_info',
        'verification_date',
        'expiry_date',
        'rejection_reason',
        'admin_notes',
        'created_at',
        'updated_at'
    ];

    protected $casts = [
        'personal_info' => 'array',
        'business_info' => 'array',
        'verification_date' => 'datetime',
        'expiry_date' => 'datetime',
        'created_at' => 'datetime',
        'updated_at' => 'datetime'
    ];

    // Verification statuses
    const STATUS_PENDING = 'pending';
    const STATUS_APPROVED = 'approved';
    const STATUS_REJECTED = 'rejected';
    const STATUS_EXPIRED = 'expired';
    const STATUS_UNDER_REVIEW = 'under_review';

    // Verification types
    const TYPE_INDIVIDUAL = 'individual';
    const TYPE_BUSINESS = 'business';
    const TYPE_SELLER = 'seller';
    const TYPE_STAKER = 'staker';

    // Verification levels
    const LEVEL_BASIC = 'basic';
    const LEVEL_INTERMEDIATE = 'intermediate';
    const LEVEL_ADVANCED = 'advanced';
    const LEVEL_PREMIUM = 'premium';

    // Relationships
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function documents(): HasMany
    {
        return $this->hasMany(KYCDocument::class);
    }

    // Scopes
    public function scopePending($query)
    {
        return $query->where('status', self::STATUS_PENDING);
    }

    public function scopeApproved($query)
    {
        return $query->where('status', self::STATUS_APPROVED);
    }

    public function scopeRejected($query)
    {
        return $query->where('status', self::STATUS_REJECTED);
    }

    public function scopeExpired($query)
    {
        return $query->where('status', self::STATUS_EXPIRED);
    }

    public function scopeUnderReview($query)
    {
        return $query->where('status', self::STATUS_UNDER_REVIEW);
    }

    public function scopeByType($query, string $type)
    {
        return $query->where('type', $type);
    }

    public function scopeByLevel($query, string $level)
    {
        return $query->where('level', $level);
    }

    public function scopeByUser($query, int $userId)
    {
        return $query->where('user_id', $userId);
    }

    public function scopeValid($query)
    {
        return $query->where('status', self::STATUS_APPROVED)
                    ->where('expiry_date', '>', now());
    }

    public function scopeExpiringSoon($query, int $days = 30)
    {
        return $query->where('status', self::STATUS_APPROVED)
                    ->where('expiry_date', '<=', now()->addDays($days))
                    ->where('expiry_date', '>', now());
    }

    public function scopeOrderByCreated($query)
    {
        return $query->orderBy('created_at', 'desc');
    }

    public function scopeOrderByExpiry($query)
    {
        return $query->orderBy('expiry_date', 'asc');
    }

    // Accessors
    public function getStatusDisplayAttribute(): string
    {
        return match($this->status) {
            self::STATUS_PENDING => 'Pending',
            self::STATUS_APPROVED => 'Approved',
            self::STATUS_REJECTED => 'Rejected',
            self::STATUS_EXPIRED => 'Expired',
            self::STATUS_UNDER_REVIEW => 'Under Review',
            default => ucfirst($this->status)
        };
    }

    public function getTypeDisplayAttribute(): string
    {
        return match($this->type) {
            self::TYPE_INDIVIDUAL => 'Individual',
            self::TYPE_BUSINESS => 'Business',
            self::TYPE_SELLER => 'Seller',
            self::TYPE_STAKER => 'Staker',
            default => ucfirst($this->type)
        };
    }

    public function getLevelDisplayAttribute(): string
    {
        return match($this->level) {
            self::LEVEL_BASIC => 'Basic',
            self::LEVEL_INTERMEDIATE => 'Intermediate',
            self::LEVEL_ADVANCED => 'Advanced',
            self::LEVEL_PREMIUM => 'Premium',
            default => ucfirst($this->level)
        };
    }

    public function getStatusColorAttribute(): string
    {
        return match($this->status) {
            self::STATUS_PENDING => 'yellow',
            self::STATUS_APPROVED => 'green',
            self::STATUS_REJECTED => 'red',
            self::STATUS_EXPIRED => 'gray',
            self::STATUS_UNDER_REVIEW => 'blue',
            default => 'gray'
        };
    }

    public function getIsPendingAttribute(): bool
    {
        return $this->status === self::STATUS_PENDING;
    }

    public function getIsApprovedAttribute(): bool
    {
        return $this->status === self::STATUS_APPROVED;
    }

    public function getIsRejectedAttribute(): bool
    {
        return $this->status === self::STATUS_REJECTED;
    }

    public function getIsExpiredAttribute(): bool
    {
        return $this->status === self::STATUS_EXPIRED || $this->expiry_date < now();
    }

    public function getIsUnderReviewAttribute(): bool
    {
        return $this->status === self::STATUS_UNDER_REVIEW;
    }

    public function getIsValidAttribute(): bool
    {
        return $this->is_approved && !$this->is_expired;
    }

    public function getFullNameAttribute(): string
    {
        $personalInfo = $this->personal_info;
        if (!$personalInfo) {
            return '';
        }
        
        $firstName = $personalInfo['first_name'] ?? '';
        $lastName = $personalInfo['last_name'] ?? '';
        $middleName = $personalInfo['middle_name'] ?? '';
        
        return trim($firstName . ' ' . $middleName . ' ' . $lastName);
    }

    public function getAgeAttribute(): int
    {
        $personalInfo = $this->personal_info;
        if (!$personalInfo || !isset($personalInfo['date_of_birth'])) {
            return 0;
        }
        
        return now()->diffInYears($personalInfo['date_of_birth']);
    }

    public function getCanStakeAttribute(): bool
    {
        return $this->is_valid && $this->age >= 18;
    }

    public function getCanSellAttribute(): bool
    {
        return $this->is_valid && in_array($this->type, [self::TYPE_SELLER, self::TYPE_BUSINESS]);
    }

    public function getDaysUntilExpiryAttribute(): int
    {
        if ($this->is_expired) {
            return 0;
        }
        
        return now()->diffInDays($this->expiry_date, false);
    }

    public function getFormattedExpiryDateAttribute(): string
    {
        return $this->expiry_date->format('M j, Y');
    }

    public function getFormattedVerificationDateAttribute(): string
    {
        return $this->verification_date->format('M j, Y');
    }

    public function getDocumentCountAttribute(): int
    {
        return $this->documents()->count();
    }

    public function getApprovedDocumentCountAttribute(): int
    {
        return $this->documents()->where('status', 'approved')->count();
    }

    public function getRejectedDocumentCountAttribute(): int
    {
        return $this->documents()->where('status', 'rejected')->count();
    }

    public function getPendingDocumentCountAttribute(): int
    {
        return $this->documents()->where('status', 'pending')->count();
    }

    // Helper methods
    public function approve(string $adminNotes = null): bool
    {
        if ($this->status !== self::STATUS_PENDING && $this->status !== self::STATUS_UNDER_REVIEW) {
            return false;
        }
        
        $this->update([
            'status' => self::STATUS_APPROVED,
            'admin_notes' => $adminNotes,
            'updated_at' => now()
        ]);
        
        // Update user verification status
        $this->user->update([
            'kyc_verified' => true,
            'kyc_verified_at' => now()
        ]);
        
        return true;
    }

    public function reject(string $rejectionReason, string $adminNotes = null): bool
    {
        if ($this->status !== self::STATUS_PENDING && $this->status !== self::STATUS_UNDER_REVIEW) {
            return false;
        }
        
        $this->update([
            'status' => self::STATUS_REJECTED,
            'rejection_reason' => $rejectionReason,
            'admin_notes' => $adminNotes,
            'updated_at' => now()
        ]);
        
        return true;
    }

    public function expire(): bool
    {
        if ($this->status !== self::STATUS_APPROVED) {
            return false;
        }
        
        $this->update([
            'status' => self::STATUS_EXPIRED,
            'updated_at' => now()
        ]);
        
        // Update user verification status
        $this->user->update([
            'kyc_verified' => false,
            'kyc_verified_at' => null
        ]);
        
        return true;
    }

    public function renew(int $years = 1): bool
    {
        if (!$this->is_approved) {
            return false;
        }
        
        $this->update([
            'expiry_date' => now()->addYears($years),
            'updated_at' => now()
        ]);
        
        return true;
    }

    public function getPersonalInfoField(string $field): mixed
    {
        return $this->personal_info[$field] ?? null;
    }

    public function getBusinessInfoField(string $field): mixed
    {
        return $this->business_info[$field] ?? null;
    }

    public function hasDocument(string $type): bool
    {
        return $this->documents()->where('type', $type)->exists();
    }

    public function getDocument(string $type): ?KYCDocument
    {
        return $this->documents()->where('type', $type)->first();
    }

    public function getApprovedDocuments()
    {
        return $this->documents()->where('status', 'approved')->get();
    }

    public function getRejectedDocuments()
    {
        return $this->documents()->where('status', 'rejected')->get();
    }

    public function getPendingDocuments()
    {
        return $this->documents()->where('status', 'pending')->get();
    }

    public function isDocumentComplete(): bool
    {
        $requiredDocuments = $this->getRequiredDocuments();
        $approvedDocuments = $this->getApprovedDocuments();
        
        foreach ($requiredDocuments as $requiredDoc) {
            if (!$approvedDocuments->contains('type', $requiredDoc)) {
                return false;
            }
        }
        
        return true;
    }

    public function getRequiredDocuments(): array
    {
        return match($this->type) {
            self::TYPE_INDIVIDUAL => ['national_id', 'passport'],
            self::TYPE_STAKER => ['national_id', 'passport', 'utility_bill'],
            self::TYPE_SELLER => ['national_id', 'passport', 'bank_statement', 'utility_bill'],
            self::TYPE_BUSINESS => ['business_license', 'tax_certificate', 'bank_statement'],
            default => ['national_id']
        };
    }

    public function getMissingDocuments(): array
    {
        $requiredDocuments = $this->getRequiredDocuments();
        $approvedDocuments = $this->getApprovedDocuments()->pluck('type')->toArray();
        
        return array_diff($requiredDocuments, $approvedDocuments);
    }

    public function getCompletionPercentage(): float
    {
        $requiredDocuments = $this->getRequiredDocuments();
        $approvedDocuments = $this->getApprovedDocuments()->pluck('type')->toArray();
        
        $completedCount = count(array_intersect($requiredDocuments, $approvedDocuments));
        $totalCount = count($requiredDocuments);
        
        return $totalCount > 0 ? ($completedCount / $totalCount) * 100 : 0;
    }

    public function getVerificationSummary(): array
    {
        return [
            'id' => $this->id,
            'status' => $this->status,
            'type' => $this->type,
            'level' => $this->level,
            'full_name' => $this->full_name,
            'age' => $this->age,
            'can_stake' => $this->can_stake,
            'can_sell' => $this->can_sell,
            'is_valid' => $this->is_valid,
            'expiry_date' => $this->formatted_expiry_date,
            'days_until_expiry' => $this->days_until_expiry,
            'document_count' => $this->document_count,
            'completion_percentage' => $this->getCompletionPercentage(),
            'missing_documents' => $this->getMissingDocuments()
        ];
    }

    // Static methods
    public static function getStatuses(): array
    {
        return [
            self::STATUS_PENDING => 'Pending',
            self::STATUS_APPROVED => 'Approved',
            self::STATUS_REJECTED => 'Rejected',
            self::STATUS_EXPIRED => 'Expired',
            self::STATUS_UNDER_REVIEW => 'Under Review'
        ];
    }

    public static function getTypes(): array
    {
        return [
            self::TYPE_INDIVIDUAL => 'Individual',
            self::TYPE_BUSINESS => 'Business',
            self::TYPE_SELLER => 'Seller',
            self::TYPE_STAKER => 'Staker'
        ];
    }

    public static function getLevels(): array
    {
        return [
            self::LEVEL_BASIC => 'Basic',
            self::LEVEL_INTERMEDIATE => 'Intermediate',
            self::LEVEL_ADVANCED => 'Advanced',
            self::LEVEL_PREMIUM => 'Premium'
        ];
    }

    public static function getStatusColors(): array
    {
        return [
            self::STATUS_PENDING => 'yellow',
            self::STATUS_APPROVED => 'green',
            self::STATUS_REJECTED => 'red',
            self::STATUS_EXPIRED => 'gray',
            self::STATUS_UNDER_REVIEW => 'blue'
        ];
    }

    public static function getVerificationStats(): array
    {
        return [
            'total' => self::count(),
            'pending' => self::where('status', self::STATUS_PENDING)->count(),
            'approved' => self::where('status', self::STATUS_APPROVED)->count(),
            'rejected' => self::where('status', self::STATUS_REJECTED)->count(),
            'expired' => self::where('status', self::STATUS_EXPIRED)->count(),
            'under_review' => self::where('status', self::STATUS_UNDER_REVIEW)->count(),
            'expiring_soon' => self::expiringSoon()->count()
        ];
    }

    public static function getTypeStats(): array
    {
        return [
            'individual' => self::where('type', self::TYPE_INDIVIDUAL)->count(),
            'business' => self::where('type', self::TYPE_BUSINESS)->count(),
            'seller' => self::where('type', self::TYPE_SELLER)->count(),
            'staker' => self::where('type', self::TYPE_STAKER)->count()
        ];
    }

    public static function getLevelStats(): array
    {
        return [
            'basic' => self::where('level', self::LEVEL_BASIC)->count(),
            'intermediate' => self::where('level', self::LEVEL_INTERMEDIATE)->count(),
            'advanced' => self::where('level', self::LEVEL_ADVANCED)->count(),
            'premium' => self::where('level', self::LEVEL_PREMIUM)->count()
        ];
    }
}
