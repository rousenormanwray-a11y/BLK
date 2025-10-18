<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class SocialAccount extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'provider',
        'provider_id',
        'name',
        'email',
        'avatar',
        'access_token',
        'refresh_token',
        'token_expires_at',
        'is_active',
        'last_used_at',
        'created_at',
        'updated_at'
    ];

    protected $casts = [
        'access_token' => 'encrypted',
        'refresh_token' => 'encrypted',
        'token_expires_at' => 'datetime',
        'is_active' => 'boolean',
        'last_used_at' => 'datetime',
        'created_at' => 'datetime',
        'updated_at' => 'datetime'
    ];

    // Social providers
    const PROVIDER_FACEBOOK = 'facebook';
    const PROVIDER_TWITTER = 'twitter';
    const PROVIDER_INSTAGRAM = 'instagram';
    const PROVIDER_TIKTOK = 'tiktok';
    const PROVIDER_GOOGLE = 'google';
    const PROVIDER_APPLE = 'apple';

    // Relationships
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    // Scopes
    public function scopeActive($query)
    {
        return $query->where('is_active', true);
    }

    public function scopeByProvider($query, string $provider)
    {
        return $query->where('provider', $provider);
    }

    public function scopeExpired($query)
    {
        return $query->where('token_expires_at', '<', now());
    }

    public function scopeValid($query)
    {
        return $query->where('is_active', true)
                    ->where(function ($q) {
                        $q->whereNull('token_expires_at')
                          ->orWhere('token_expires_at', '>', now());
                    });
    }

    // Accessors
    public function getProviderDisplayNameAttribute(): string
    {
        return match($this->provider) {
            self::PROVIDER_FACEBOOK => 'Facebook',
            self::PROVIDER_TWITTER => 'Twitter',
            self::PROVIDER_INSTAGRAM => 'Instagram',
            self::PROVIDER_TIKTOK => 'TikTok',
            self::PROVIDER_GOOGLE => 'Google',
            self::PROVIDER_APPLE => 'Apple',
            default => ucfirst($this->provider)
        };
    }

    public function getProviderIconAttribute(): string
    {
        return match($this->provider) {
            self::PROVIDER_FACEBOOK => 'fab fa-facebook',
            self::PROVIDER_TWITTER => 'fab fa-twitter',
            self::PROVIDER_INSTAGRAM => 'fab fa-instagram',
            self::PROVIDER_TIKTOK => 'fab fa-tiktok',
            self::PROVIDER_GOOGLE => 'fab fa-google',
            self::PROVIDER_APPLE => 'fab fa-apple',
            default => 'fas fa-share-alt'
        };
    }

    public function getProviderColorAttribute(): string
    {
        return match($this->provider) {
            self::PROVIDER_FACEBOOK => 'bg-blue-600',
            self::PROVIDER_TWITTER => 'bg-blue-400',
            self::PROVIDER_INSTAGRAM => 'bg-pink-500',
            self::PROVIDER_TIKTOK => 'bg-black',
            self::PROVIDER_GOOGLE => 'bg-red-500',
            self::PROVIDER_APPLE => 'bg-gray-800',
            default => 'bg-gray-500'
        };
    }

    public function getIsTokenExpiredAttribute(): bool
    {
        return $this->token_expires_at && $this->token_expires_at->isPast();
    }

    public function getIsValidAttribute(): bool
    {
        return $this->is_active && !$this->is_token_expired;
    }

    // Mutators
    public function setAccessTokenAttribute($value)
    {
        $this->attributes['access_token'] = encrypt($value);
    }

    public function setRefreshTokenAttribute($value)
    {
        $this->attributes['refresh_token'] = $value ? encrypt($value) : null;
    }

    // Helper methods
    public function refreshAccessToken(): bool
    {
        if (!$this->refresh_token) {
            return false;
        }

        try {
            $newToken = $this->getRefreshedToken();
            
            if ($newToken) {
                $this->update([
                    'access_token' => $newToken['access_token'],
                    'refresh_token' => $newToken['refresh_token'] ?? $this->refresh_token,
                    'token_expires_at' => $newToken['expires_at'] ?? null,
                    'last_used_at' => now()
                ]);
                
                return true;
            }
            
            return false;
        } catch (\Exception $e) {
            \Log::error('Failed to refresh access token', [
                'user_id' => $this->user_id,
                'provider' => $this->provider,
                'error' => $e->getMessage()
            ]);
            
            return false;
        }
    }

    public function revokeAccess(): bool
    {
        try {
            $this->revokeToken();
            
            $this->update([
                'is_active' => false,
                'access_token' => null,
                'refresh_token' => null,
                'token_expires_at' => null
            ]);
            
            return true;
        } catch (\Exception $e) {
            \Log::error('Failed to revoke access token', [
                'user_id' => $this->user_id,
                'provider' => $this->provider,
                'error' => $e->getMessage()
            ]);
            
            return false;
        }
    }

    public function updateLastUsed(): void
    {
        $this->update(['last_used_at' => now()]);
    }

    // Private methods
    private function getRefreshedToken(): ?array
    {
        // Implementation would depend on the specific provider's API
        // This is a placeholder for the actual token refresh logic
        
        switch ($this->provider) {
            case self::PROVIDER_FACEBOOK:
                return $this->refreshFacebookToken();
            case self::PROVIDER_TWITTER:
                return $this->refreshTwitterToken();
            case self::PROVIDER_INSTAGRAM:
                return $this->refreshInstagramToken();
            case self::PROVIDER_TIKTOK:
                return $this->refreshTikTokToken();
            default:
                return null;
        }
    }

    private function refreshFacebookToken(): ?array
    {
        // Facebook token refresh implementation
        return null;
    }

    private function refreshTwitterToken(): ?array
    {
        // Twitter token refresh implementation
        return null;
    }

    private function refreshInstagramToken(): ?array
    {
        // Instagram token refresh implementation
        return null;
    }

    private function refreshTikTokToken(): ?array
    {
        // TikTok token refresh implementation
        return null;
    }

    private function revokeToken(): void
    {
        // Implementation would depend on the specific provider's API
        // This is a placeholder for the actual token revocation logic
    }

    // Static methods
    public static function getProviders(): array
    {
        return [
            self::PROVIDER_FACEBOOK => 'Facebook',
            self::PROVIDER_TWITTER => 'Twitter',
            self::PROVIDER_INSTAGRAM => 'Instagram',
            self::PROVIDER_TIKTOK => 'TikTok',
            self::PROVIDER_GOOGLE => 'Google',
            self::PROVIDER_APPLE => 'Apple'
        ];
    }

    public static function getSharingProviders(): array
    {
        return [
            self::PROVIDER_FACEBOOK => 'Facebook',
            self::PROVIDER_TWITTER => 'Twitter',
            self::PROVIDER_INSTAGRAM => 'Instagram',
            self::PROVIDER_TIKTOK => 'TikTok'
        ];
    }
}
