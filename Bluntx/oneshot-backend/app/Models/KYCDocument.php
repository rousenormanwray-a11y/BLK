<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class KYCDocument extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'kyc_verification_id',
        'type',
        'status',
        'file_url',
        'file_name',
        'file_size',
        'uploaded_at',
        'verified_at',
        'rejection_reason',
        'created_at',
        'updated_at'
    ];

    protected $casts = [
        'uploaded_at' => 'datetime',
        'verified_at' => 'datetime',
        'created_at' => 'datetime',
        'updated_at' => 'datetime'
    ];

    // Document types
    const TYPE_PASSPORT = 'passport';
    const TYPE_NATIONAL_ID = 'national_id';
    const TYPE_DRIVERS_LICENSE = 'drivers_license';
    const TYPE_UTILITY_BILL = 'utility_bill';
    const TYPE_BANK_STATEMENT = 'bank_statement';
    const TYPE_BUSINESS_LICENSE = 'business_license';
    const TYPE_TAX_CERTIFICATE = 'tax_certificate';

    // Document statuses
    const STATUS_PENDING = 'pending';
    const STATUS_APPROVED = 'approved';
    const STATUS_REJECTED = 'rejected';

    // Relationships
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function kycVerification(): BelongsTo
    {
        return $this->belongsTo(KYCVerification::class);
    }

    // Scopes
    public function scopeByUser($query, int $userId)
    {
        return $query->where('user_id', $userId);
    }

    public function scopeByType($query, string $type)
    {
        return $query->where('type', $type);
    }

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

    public function scopeByStatus($query, string $status)
    {
        return $query->where('status', $status);
    }

    public function scopeOrderByUploaded($query)
    {
        return $query->orderBy('uploaded_at', 'desc');
    }

    public function scopeOrderByVerified($query)
    {
        return $query->orderBy('verified_at', 'desc');
    }

    // Accessors
    public function getTypeDisplayAttribute(): string
    {
        return match($this->type) {
            self::TYPE_PASSPORT => 'Passport',
            self::TYPE_NATIONAL_ID => 'National ID',
            self::TYPE_DRIVERS_LICENSE => 'Driver\'s License',
            self::TYPE_UTILITY_BILL => 'Utility Bill',
            self::TYPE_BANK_STATEMENT => 'Bank Statement',
            self::TYPE_BUSINESS_LICENSE => 'Business License',
            self::TYPE_TAX_CERTIFICATE => 'Tax Certificate',
            default => ucfirst($this->type)
        };
    }

    public function getStatusDisplayAttribute(): string
    {
        return match($this->status) {
            self::STATUS_PENDING => 'Pending',
            self::STATUS_APPROVED => 'Approved',
            self::STATUS_REJECTED => 'Rejected',
            default => ucfirst($this->status)
        };
    }

    public function getStatusColorAttribute(): string
    {
        return match($this->status) {
            self::STATUS_PENDING => 'yellow',
            self::STATUS_APPROVED => 'green',
            self::STATUS_REJECTED => 'red',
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

    public function getFormattedFileSizeAttribute(): string
    {
        $bytes = $this->file_size;
        $units = ['B', 'KB', 'MB', 'GB'];
        
        for ($i = 0; $bytes > 1024 && $i < count($units) - 1; $i++) {
            $bytes /= 1024;
        }
        
        return round($bytes, 2) . ' ' . $units[$i];
    }

    public function getFileExtensionAttribute(): string
    {
        return pathinfo($this->file_name, PATHINFO_EXTENSION);
    }

    public function getFileTypeAttribute(): string
    {
        $extension = strtolower($this->file_extension);
        
        return match($extension) {
            'jpg', 'jpeg', 'png', 'gif' => 'image',
            'pdf' => 'document',
            'doc', 'docx' => 'document',
            default => 'unknown'
        };
    }

    public function getIsImageAttribute(): bool
    {
        return $this->file_type === 'image';
    }

    public function getIsDocumentAttribute(): bool
    {
        return $this->file_type === 'document';
    }

    public function getUploadDateAttribute(): string
    {
        return $this->uploaded_at->format('M j, Y');
    }

    public function getUploadTimeAttribute(): string
    {
        return $this->uploaded_at->format('g:i A');
    }

    public function getVerifiedDateAttribute(): ?string
    {
        return $this->verified_at ? $this->verified_at->format('M j, Y') : null;
    }

    public function getVerifiedTimeAttribute(): ?string
    {
        return $this->verified_at ? $this->verified_at->format('g:i A') : null;
    }

    public function getDaysSinceUploadAttribute(): int
    {
        return now()->diffInDays($this->uploaded_at);
    }

    public function getDaysSinceVerificationAttribute(): ?int
    {
        if (!$this->verified_at) {
            return null;
        }
        
        return now()->diffInDays($this->verified_at);
    }

    public function getFileUrlAttribute(): string
    {
        // Return the full URL for the file
        return Storage::disk('s3')->url($this->attributes['file_url']);
    }

    public function getThumbnailUrlAttribute(): ?string
    {
        if (!$this->is_image) {
            return null;
        }
        
        // Generate thumbnail URL for images
        $path = pathinfo($this->attributes['file_url']);
        $thumbnailPath = $path['dirname'] . '/thumbnails/' . $path['filename'] . '_thumb.' . $path['extension'];
        
        return Storage::disk('s3')->exists($thumbnailPath) ? Storage::disk('s3')->url($thumbnailPath) : null;
    }

    // Helper methods
    public function approve(): bool
    {
        if ($this->status !== self::STATUS_PENDING) {
            return false;
        }
        
        $this->update([
            'status' => self::STATUS_APPROVED,
            'verified_at' => now()
        ]);
        
        return true;
    }

    public function reject(string $rejectionReason): bool
    {
        if ($this->status !== self::STATUS_PENDING) {
            return false;
        }
        
        $this->update([
            'status' => self::STATUS_REJECTED,
            'rejection_reason' => $rejectionReason
        ]);
        
        return true;
    }

    public function getFileContent(): string
    {
        return Storage::disk('s3')->get($this->attributes['file_url']);
    }

    public function deleteFile(): bool
    {
        try {
            Storage::disk('s3')->delete($this->attributes['file_url']);
            
            // Delete thumbnail if it exists
            if ($this->is_image) {
                $path = pathinfo($this->attributes['file_url']);
                $thumbnailPath = $path['dirname'] . '/thumbnails/' . $path['filename'] . '_thumb.' . $path['extension'];
                Storage::disk('s3')->delete($thumbnailPath);
            }
            
            return true;
        } catch (\Exception $e) {
            return false;
        }
    }

    public function getValidationRules(): array
    {
        return match($this->type) {
            self::TYPE_PASSPORT => [
                'required' => true,
                'file_types' => ['jpg', 'jpeg', 'png', 'pdf'],
                'max_size' => 10240, // 10MB
                'description' => 'Clear photo of passport data page'
            ],
            self::TYPE_NATIONAL_ID => [
                'required' => true,
                'file_types' => ['jpg', 'jpeg', 'png', 'pdf'],
                'max_size' => 10240,
                'description' => 'Clear photo of both sides of national ID'
            ],
            self::TYPE_DRIVERS_LICENSE => [
                'required' => false,
                'file_types' => ['jpg', 'jpeg', 'png', 'pdf'],
                'max_size' => 10240,
                'description' => 'Clear photo of both sides of driver\'s license'
            ],
            self::TYPE_UTILITY_BILL => [
                'required' => true,
                'file_types' => ['jpg', 'jpeg', 'png', 'pdf'],
                'max_size' => 10240,
                'description' => 'Recent utility bill (within 3 months)'
            ],
            self::TYPE_BANK_STATEMENT => [
                'required' => true,
                'file_types' => ['pdf'],
                'max_size' => 10240,
                'description' => 'Recent bank statement (within 3 months)'
            ],
            self::TYPE_BUSINESS_LICENSE => [
                'required' => true,
                'file_types' => ['jpg', 'jpeg', 'png', 'pdf'],
                'max_size' => 10240,
                'description' => 'Valid business license or registration certificate'
            ],
            self::TYPE_TAX_CERTIFICATE => [
                'required' => true,
                'file_types' => ['jpg', 'jpeg', 'png', 'pdf'],
                'max_size' => 10240,
                'description' => 'Tax registration certificate or tax clearance'
            ],
            default => [
                'required' => false,
                'file_types' => ['jpg', 'jpeg', 'png', 'pdf'],
                'max_size' => 10240,
                'description' => 'Document verification'
            ]
        };
    }

    public function isValidFileType(string $extension): bool
    {
        $rules = $this->getValidationRules();
        return in_array(strtolower($extension), $rules['file_types']);
    }

    public function isValidFileSize(int $size): bool
    {
        $rules = $this->getValidationRules();
        return $size <= ($rules['max_size'] * 1024); // Convert KB to bytes
    }

    public function getDocumentSummary(): array
    {
        return [
            'id' => $this->id,
            'type' => $this->type,
            'type_display' => $this->type_display,
            'status' => $this->status,
            'status_display' => $this->status_display,
            'file_name' => $this->file_name,
            'file_size' => $this->formatted_file_size,
            'file_type' => $this->file_type,
            'upload_date' => $this->upload_date,
            'verified_date' => $this->verified_date,
            'days_since_upload' => $this->days_since_upload,
            'rejection_reason' => $this->rejection_reason
        ];
    }

    // Static methods
    public static function getTypes(): array
    {
        return [
            self::TYPE_PASSPORT => 'Passport',
            self::TYPE_NATIONAL_ID => 'National ID',
            self::TYPE_DRIVERS_LICENSE => 'Driver\'s License',
            self::TYPE_UTILITY_BILL => 'Utility Bill',
            self::TYPE_BANK_STATEMENT => 'Bank Statement',
            self::TYPE_BUSINESS_LICENSE => 'Business License',
            self::TYPE_TAX_CERTIFICATE => 'Tax Certificate'
        ];
    }

    public static function getStatuses(): array
    {
        return [
            self::STATUS_PENDING => 'Pending',
            self::STATUS_APPROVED => 'Approved',
            self::STATUS_REJECTED => 'Rejected'
        ];
    }

    public static function getStatusColors(): array
    {
        return [
            self::STATUS_PENDING => 'yellow',
            self::STATUS_APPROVED => 'green',
            self::STATUS_REJECTED => 'red'
        ];
    }

    public static function getRequiredDocuments(string $verificationType): array
    {
        return match($verificationType) {
            KYCVerification::TYPE_INDIVIDUAL => [
                self::TYPE_NATIONAL_ID,
                self::TYPE_PASSPORT
            ],
            KYCVerification::TYPE_STAKER => [
                self::TYPE_NATIONAL_ID,
                self::TYPE_PASSPORT,
                self::TYPE_UTILITY_BILL
            ],
            KYCVerification::TYPE_SELLER => [
                self::TYPE_NATIONAL_ID,
                self::TYPE_PASSPORT,
                self::TYPE_BANK_STATEMENT,
                self::TYPE_UTILITY_BILL
            ],
            KYCVerification::TYPE_BUSINESS => [
                self::TYPE_BUSINESS_LICENSE,
                self::TYPE_TAX_CERTIFICATE,
                self::TYPE_BANK_STATEMENT
            ],
            default => [self::TYPE_NATIONAL_ID]
        };
    }

    public static function getDocumentStats(): array
    {
        return [
            'total' => self::count(),
            'pending' => self::where('status', self::STATUS_PENDING)->count(),
            'approved' => self::where('status', self::STATUS_APPROVED)->count(),
            'rejected' => self::where('status', self::STATUS_REJECTED)->count(),
            'by_type' => self::selectRaw('type, count(*) as count')
                ->groupBy('type')
                ->pluck('count', 'type')
                ->toArray(),
            'by_status' => self::selectRaw('status, count(*) as count')
                ->groupBy('status')
                ->pluck('count', 'status')
                ->toArray()
        ];
    }

    public static function getTypeStats(): array
    {
        return [
            'passport' => self::where('type', self::TYPE_PASSPORT)->count(),
            'national_id' => self::where('type', self::TYPE_NATIONAL_ID)->count(),
            'drivers_license' => self::where('type', self::TYPE_DRIVERS_LICENSE)->count(),
            'utility_bill' => self::where('type', self::TYPE_UTILITY_BILL)->count(),
            'bank_statement' => self::where('type', self::TYPE_BANK_STATEMENT)->count(),
            'business_license' => self::where('type', self::TYPE_BUSINESS_LICENSE)->count(),
            'tax_certificate' => self::where('type', self::TYPE_TAX_CERTIFICATE)->count()
        ];
    }
}
