<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Cart extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'session_id',
        'total_amount',
        'total_items',
        'expires_at',
    ];

    protected $casts = [
        'total_amount' => 'decimal:2',
        'total_items' => 'integer',
        'expires_at' => 'datetime',
    ];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function items(): HasMany
    {
        return $this->hasMany(CartItem::class);
    }

    public function scopeForUser($query, User $user)
    {
        return $query->where('user_id', $user->id);
    }

    public function scopeForSession($query, string $sessionId)
    {
        return $query->where('session_id', $sessionId);
    }

    public function scopeActive($query)
    {
        return $query->where('expires_at', '>', now());
    }

    public function calculateTotals(): void
    {
        $totalAmount = 0;
        $totalItems = 0;

        foreach ($this->items as $item) {
            $totalAmount += $item->getTotalPrice();
            $totalItems += $item->quantity;
        }

        $this->update([
            'total_amount' => $totalAmount,
            'total_items' => $totalItems,
        ]);
    }

    public function isEmpty(): bool
    {
        return $this->items()->count() === 0;
    }

    public function getTotalWeight(): float
    {
        return $this->items->sum(function ($item) {
            return $item->product->weight * $item->quantity;
        });
    }

    public function hasDigitalItems(): bool
    {
        return $this->items()->whereHas('product', function ($query) {
            $query->where('is_digital', true);
        })->exists();
    }

    public function hasPhysicalItems(): bool
    {
        return $this->items()->whereHas('product', function ($query) {
            $query->where('is_digital', false);
        })->exists();
    }

    public function clear(): void
    {
        $this->items()->delete();
        $this->update([
            'total_amount' => 0,
            'total_items' => 0,
        ]);
    }
}
