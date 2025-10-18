<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class AdminFeatureControl extends Model
{
    use HasFactory;

    protected $fillable = [
        'feature_key',
        'feature_name',
        'description',
        'is_enabled',
        'is_visible',
        'permissions',
        'settings',
        'category',
        'sort_order',
        'icon',
        'color',
        'updated_by',
    ];

    protected $casts = [
        'is_enabled' => 'boolean',
        'is_visible' => 'boolean',
        'permissions' => 'array',
        'settings' => 'array',
        'sort_order' => 'integer',
    ];

    /**
     * Get the admin who last updated this feature
     */
    public function updatedBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'updated_by');
    }

    /**
     * Scope for enabled features
     */
    public function scopeEnabled($query)
    {
        return $query->where('is_enabled', true);
    }

    /**
     * Scope for visible features
     */
    public function scopeVisible($query)
    {
        return $query->where('is_visible', true);
    }

    /**
     * Scope for features by category
     */
    public function scopeByCategory($query, $category)
    {
        return $query->where('category', $category);
    }

    /**
     * Get features ordered by sort order
     */
    public function scopeOrdered($query)
    {
        return $query->orderBy('sort_order')->orderBy('feature_name');
    }

    /**
     * Check if feature is accessible by user role
     */
    public function isAccessibleByRole($role)
    {
        if (!$this->is_enabled) {
            return false;
        }

        $permissions = $this->permissions ?? [];
        
        // If no specific permissions set, allow all roles
        if (empty($permissions)) {
            return true;
        }

        return in_array($role, $permissions);
    }

    /**
     * Get setting value for this feature
     */
    public function getSetting($key, $default = null)
    {
        $settings = $this->settings ?? [];
        return $settings[$key] ?? $default;
    }

    /**
     * Set setting value for this feature
     */
    public function setSetting($key, $value)
    {
        $settings = $this->settings ?? [];
        $settings[$key] = $value;
        $this->settings = $settings;
        $this->save();
    }
}