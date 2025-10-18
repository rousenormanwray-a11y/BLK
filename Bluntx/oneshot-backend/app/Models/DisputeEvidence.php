<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Facades\Storage;

class DisputeEvidence extends Model
{
    use HasFactory;

    protected $fillable = [
        'dispute_id',
        'type',
        'filename',
        'file_path',
        'file_size',
        'description',
        'uploaded_by'
    ];

    /**
     * Get the dispute that owns the evidence
     */
    public function dispute(): BelongsTo
    {
        return $this->belongsTo(Dispute::class);
    }

    /**
     * Get the user who uploaded the evidence
     */
    public function uploader(): BelongsTo
    {
        return $this->belongsTo(User::class, 'uploaded_by');
    }

    /**
     * Get the file URL
     */
    public function getFileUrlAttribute(): string
    {
        return Storage::disk('s3')->url($this->file_path);
    }

    /**
     * Get formatted file size
     */
    public function getFormattedFileSizeAttribute(): string
    {
        if ($this->file_size === 0) return '0 Bytes';
        
        $k = 1024;
        $sizes = ['Bytes', 'KB', 'MB', 'GB'];
        $i = floor(log($this->file_size) / log($k));
        
        return round($this->file_size / pow($k, $i), 2) . ' ' . $sizes[$i];
    }

    /**
     * Get file extension
     */
    public function getFileExtensionAttribute(): string
    {
        return pathinfo($this->filename, PATHINFO_EXTENSION);
    }

    /**
     * Check if file is an image
     */
    public function isImage(): bool
    {
        return in_array($this->type, ['image', 'screenshot']);
    }

    /**
     * Check if file is a video
     */
    public function isVideo(): bool
    {
        return $this->type === 'video';
    }

    /**
     * Check if file is audio
     */
    public function isAudio(): bool
    {
        return $this->type === 'audio';
    }

    /**
     * Check if file is a document
     */
    public function isDocument(): bool
    {
        return in_array($this->type, ['document', 'log']);
    }

    /**
     * Get type display name
     */
    public function getTypeDisplayNameAttribute(): string
    {
        return match($this->type) {
            'image' => 'Image',
            'video' => 'Video',
            'audio' => 'Audio',
            'document' => 'Document',
            'screenshot' => 'Screenshot',
            'log' => 'Log File',
            default => ucfirst($this->type)
        };
    }

    /**
     * Get type icon class
     */
    public function getTypeIconAttribute(): string
    {
        return match($this->type) {
            'image', 'screenshot' => 'file-image',
            'video' => 'file-video',
            'audio' => 'file-audio',
            'document', 'log' => 'file-text',
            default => 'file'
        };
    }

    /**
     * Scope for images
     */
    public function scopeImages($query)
    {
        return $query->whereIn('type', ['image', 'screenshot']);
    }

    /**
     * Scope for videos
     */
    public function scopeVideos($query)
    {
        return $query->where('type', 'video');
    }

    /**
     * Scope for audio files
     */
    public function scopeAudio($query)
    {
        return $query->where('type', 'audio');
    }

    /**
     * Scope for documents
     */
    public function scopeDocuments($query)
    {
        return $query->whereIn('type', ['document', 'log']);
    }

    /**
     * Delete the file from storage
     */
    public function deleteFile(): bool
    {
        if (Storage::disk('s3')->exists($this->file_path)) {
            return Storage::disk('s3')->delete($this->file_path);
        }
        
        return true;
    }

    /**
     * Override delete to also delete file
     */
    public function delete(): bool
    {
        $this->deleteFile();
        return parent::delete();
    }
}
