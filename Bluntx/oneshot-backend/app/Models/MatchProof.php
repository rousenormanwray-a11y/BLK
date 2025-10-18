<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Facades\Storage;

class MatchProof extends Model
{
    use HasFactory;

    protected $fillable = [
        'verification_id',
        'file_type',
        'file_path',
        'file_hash',
        'file_size',
        'mime_type',
        'uploaded_by'
    ];

    protected $casts = [
        'file_size' => 'integer',
        'created_at' => 'datetime',
        'updated_at' => 'datetime'
    ];

    /**
     * Get the verification this proof belongs to
     */
    public function verification(): BelongsTo
    {
        return $this->belongsTo(MatchVerification::class, 'verification_id');
    }

    /**
     * Get the user who uploaded this proof
     */
    public function uploader(): BelongsTo
    {
        return $this->belongsTo(User::class, 'uploaded_by');
    }

    /**
     * Get the full URL for the proof file
     */
    public function getUrlAttribute(): string
    {
        return Storage::disk('s3')->url($this->file_path);
    }

    /**
     * Get the file size in human readable format
     */
    public function getHumanReadableSizeAttribute(): string
    {
        $bytes = $this->file_size;
        $units = ['B', 'KB', 'MB', 'GB'];
        
        for ($i = 0; $bytes > 1024 && $i < count($units) - 1; $i++) {
            $bytes /= 1024;
        }
        
        return round($bytes, 2) . ' ' . $units[$i];
    }

    /**
     * Check if the file exists in storage
     */
    public function fileExists(): bool
    {
        return Storage::disk('s3')->exists($this->file_path);
    }

    /**
     * Verify file integrity
     */
    public function verifyIntegrity(): bool
    {
        if (!$this->fileExists()) {
            return false;
        }

        $filePath = Storage::disk('s3')->path($this->file_path);
        $currentHash = hash_file('sha256', $filePath);
        
        return $currentHash === $this->file_hash;
    }

    /**
     * Get file type icon
     */
    public function getFileTypeIcon(): string
    {
        return match ($this->file_type) {
            'photos' => '📷',
            'videos' => '🎥',
            'scoreboard' => '📊',
            'audio' => '🎵',
            default => '📄'
        };
    }

    /**
     * Get file type label
     */
    public function getFileTypeLabel(): string
    {
        return match ($this->file_type) {
            'photos' => 'Photo',
            'videos' => 'Video',
            'scoreboard' => 'Scoreboard',
            'audio' => 'Audio',
            default => 'File'
        };
    }

    /**
     * Scope to get photos
     */
    public function scopePhotos($query)
    {
        return $query->where('file_type', 'photos');
    }

    /**
     * Scope to get videos
     */
    public function scopeVideos($query)
    {
        return $query->where('file_type', 'videos');
    }

    /**
     * Scope to get scoreboard photos
     */
    public function scopeScoreboard($query)
    {
        return $query->where('file_type', 'scoreboard');
    }

    /**
     * Scope to get audio files
     */
    public function scopeAudio($query)
    {
        return $query->where('file_type', 'audio');
    }
}
