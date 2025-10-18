<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class CartItem extends Model
{
    use HasFactory;

    protected $fillable = [
        'cart_id',
        'product_id',
        'quantity',
        'price',
        'total_price',
    ];

    protected $casts = [
        'quantity' => 'integer',
        'price' => 'decimal:2',
        'total_price' => 'decimal:2',
    ];

    public function cart(): BelongsTo
    {
        return $this->belongsTo(Cart::class);
    }

    public function product(): BelongsTo
    {
        return $this->belongsTo(Product::class);
    }

    public function getTotalPrice(): float
    {
        return $this->price * $this->quantity;
    }

    public function updateQuantity(int $quantity): bool
    {
        if ($quantity <= 0) {
            return false;
        }

        if ($quantity > $this->product->stock_quantity) {
            return false;
        }

        $this->update([
            'quantity' => $quantity,
            'total_price' => $this->price * $quantity,
        ]);

        return true;
    }

    public function updatePrice(float $price): void
    {
        $this->update([
            'price' => $price,
            'total_price' => $price * $this->quantity,
        ]);
    }
}
