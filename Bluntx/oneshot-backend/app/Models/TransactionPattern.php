<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class TransactionPattern extends Model
{
    use HasFactory, SoftDeletes;

    protected $fillable = [
        'user_id',
        'pattern_type',
        'pattern_data',
        'confidence_score',
        'sample_size',
        'last_updated',
        'is_active',
        'metadata'
    ];

    protected $casts = [
        'pattern_data' => 'array',
        'metadata' => 'array',
        'confidence_score' => 'decimal:2',
        'sample_size' => 'integer',
        'is_active' => 'boolean',
        'last_updated' => 'datetime'
    ];

    // Relationships
    public function user()
    {
        return $this->belongsTo(User::class);
    }

    // Scopes
    public function scopeActive($query)
    {
        return $query->where('is_active', true);
    }

    public function scopeByType($query, $type)
    {
        return $query->where('pattern_type', $type);
    }

    public function scopeHighConfidence($query, $threshold = 0.7)
    {
        return $query->where('confidence_score', '>=', $threshold);
    }

    public function scopeForUser($query, $userId)
    {
        return $query->where('user_id', $userId);
    }

    // Helper methods
    public function isHighConfidence($threshold = 0.7)
    {
        return $this->confidence_score >= $threshold;
    }

    public function updatePattern($newData, $newSampleSize)
    {
        $this->update([
            'pattern_data' => $newData,
            'sample_size' => $newSampleSize,
            'last_updated' => now()
        ]);
    }

    public function getPatternDescription()
    {
        return match($this->pattern_type) {
            'amount_range' => "Typical amount range: {$this->pattern_data['min']} - {$this->pattern_data['max']}",
            'time_pattern' => "Common transaction times: " . implode(', ', $this->pattern_data['hours'] ?? []),
            'location_pattern' => "Frequent locations: " . implode(', ', $this->pattern_data['locations'] ?? []),
            'device_pattern' => "Common devices: " . implode(', ', $this->pattern_data['devices'] ?? []),
            'frequency_pattern' => "Transaction frequency: {$this->pattern_data['frequency']} per {$this->pattern_data['period']}",
            'behavioral_pattern' => "Behavioral pattern: {$this->pattern_data['description']}",
            default => 'Unknown pattern type'
        };
    }

    public function calculateDeviation($transactionData)
    {
        // Calculate how much a transaction deviates from this pattern
        switch ($this->pattern_type) {
            case 'amount_range':
                $amount = $transactionData['amount'] ?? 0;
                $min = $this->pattern_data['min'] ?? 0;
                $max = $this->pattern_data['max'] ?? 0;
                
                if ($amount < $min) {
                    return ($min - $amount) / $min;
                } elseif ($amount > $max) {
                    return ($amount - $max) / $max;
                }
                return 0;

            case 'time_pattern':
                $hour = $transactionData['hour'] ?? 0;
                $commonHours = $this->pattern_data['hours'] ?? [];
                return in_array($hour, $commonHours) ? 0 : 1;

            case 'location_pattern':
                $location = $transactionData['location'] ?? '';
                $commonLocations = $this->pattern_data['locations'] ?? [];
                return in_array($location, $commonLocations) ? 0 : 1;

            default:
                return 0;
        }
    }
}