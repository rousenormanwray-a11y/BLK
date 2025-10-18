<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class AppSetting extends Model
{
    use HasFactory;

    protected $fillable = [
        'setting_key',
        'setting_name',
        'description',
        'setting_type',
        'setting_value',
        'default_value',
        'options',
        'category',
        'is_public',
        'is_editable',
        'sort_order',
        'updated_by',
    ];

    protected $casts = [
        'is_public' => 'boolean',
        'is_editable' => 'boolean',
        'options' => 'array',
        'sort_order' => 'integer',
    ];

    /**
     * Get the admin who last updated this setting
     */
    public function updatedBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'updated_by');
    }

    /**
     * Scope for public settings (accessible by frontend)
     */
    public function scopePublic($query)
    {
        return $query->where('is_public', true);
    }

    /**
     * Scope for editable settings
     */
    public function scopeEditable($query)
    {
        return $query->where('is_editable', true);
    }

    /**
     * Scope for settings by category
     */
    public function scopeByCategory($query, $category)
    {
        return $query->where('category', $category);
    }

    /**
     * Get settings ordered by sort order
     */
    public function scopeOrdered($query)
    {
        return $query->orderBy('sort_order')->orderBy('setting_name');
    }

    /**
     * Get processed value based on type
     */
    public function getProcessedValue()
    {
        switch ($this->setting_type) {
            case 'boolean':
                return filter_var($this->setting_value, FILTER_VALIDATE_BOOLEAN);
            case 'number':
                return is_numeric($this->setting_value) ? (float) $this->setting_value : 0;
            case 'json':
                return json_decode($this->setting_value, true);
            default:
                return $this->setting_value;
        }
    }

    /**
     * Set value with type conversion
     */
    public function setProcessedValue($value)
    {
        switch ($this->setting_type) {
            case 'boolean':
                $this->setting_value = $value ? '1' : '0';
                break;
            case 'number':
                $this->setting_value = (string) $value;
                break;
            case 'json':
                $this->setting_value = json_encode($value);
                break;
            default:
                $this->setting_value = (string) $value;
        }
        $this->save();
    }

    /**
     * Get option value for select/dropdown
     */
    public function getOptionValue($key)
    {
        $options = $this->options ?? [];
        return $options[$key] ?? null;
    }
}