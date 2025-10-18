<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class SearchSuggestion extends Model
{
    use HasFactory;

    protected $fillable = [
        'query',
        'type',
        'suggestion',
        'weight',
        'is_active'
    ];

    protected $casts = [
        'weight' => 'integer',
        'is_active' => 'boolean',
        'created_at' => 'datetime',
        'updated_at' => 'datetime'
    ];

    /**
     * Scope to get active suggestions
     */
    public function scopeActive($query)
    {
        return $query->where('is_active', true);
    }

    /**
     * Scope to get suggestions by type
     */
    public function scopeByType($query, string $type)
    {
        return $query->where('type', $type);
    }

    /**
     * Scope to get suggestions by query
     */
    public function scopeByQuery($query, string $searchQuery)
    {
        return $query->where('query', 'LIKE', "%{$searchQuery}%");
    }

    /**
     * Scope to order by weight
     */
    public function scopeOrderedByWeight($query)
    {
        return $query->orderBy('weight', 'desc');
    }
}
