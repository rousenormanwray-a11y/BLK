<?php

namespace App\Http\Controllers;

use App\Models\Product;
use App\Models\ProductCategory;
use App\Models\Cart;
use App\Models\CartItem;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\OrderPayment;
use App\Models\ProductReview;
use App\Services\GamificationService;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class ShopController extends Controller
{
    protected GamificationService $gamificationService;

    public function __construct(GamificationService $gamificationService)
    {
        $this->gamificationService = $gamificationService;
    }

    public function getCategories(): JsonResponse
    {
        $categories = ProductCategory::active()
            ->root()
            ->with(['children' => function ($query) {
                $query->active()->orderBy('sort_order');
            }])
            ->orderBy('sort_order')
            ->get()
            ->map(function ($category) {
                return [
                    'id' => $category->id,
                    'name' => $category->name,
                    'slug' => $category->slug,
                    'description' => $category->description,
                    'image' => $category->image,
                    'icon' => $category->icon,
                    'products_count' => $category->getProductsCount(),
                    'children' => $category->children->map(function ($child) {
                        return [
                            'id' => $child->id,
                            'name' => $child->name,
                            'slug' => $child->slug,
                            'description' => $child->description,
                            'image' => $child->image,
                            'icon' => $child->icon,
                            'products_count' => $child->getProductsCount(),
                        ];
                    }),
                ];
            });

        return response()->json([
            'success' => true,
            'data' => $categories
        ]);
    }

    public function getProducts(Request $request): JsonResponse
    {
        $categoryId = $request->get('category_id');
        $search = $request->get('search');
        $sort = $request->get('sort', 'newest'); // newest, price_low, price_high, rating, popularity
        $minPrice = $request->get('min_price');
        $maxPrice = $request->get('max_price');
        $inStock = $request->get('in_stock', false);
        $featured = $request->get('featured', false);
        $limit = $request->get('limit', 20);
        $offset = $request->get('offset', 0);

        $query = Product::active()->with(['category', 'reviews']);

        if ($categoryId) {
            $query->byCategory($categoryId);
        }

        if ($search) {
            $query->search($search);
        }

        if ($minPrice) {
            $query->where('price', '>=', $minPrice);
        }

        if ($maxPrice) {
            $query->where('price', '<=', $maxPrice);
        }

        if ($inStock) {
            $query->inStock();
        }

        if ($featured) {
            $query->featured();
        }

        // Apply sorting
        switch ($sort) {
            case 'price_low':
                $query->orderBy('price', 'asc');
                break;
            case 'price_high':
                $query->orderBy('price', 'desc');
                break;
            case 'rating':
                $query->orderByRaw('(SELECT AVG(rating) FROM product_reviews WHERE product_id = products.id) DESC');
                break;
            case 'popularity':
                $query->orderByRaw('(SELECT COUNT(*) FROM order_items WHERE product_id = products.id) DESC');
                break;
            default: // newest
                $query->orderBy('created_at', 'desc');
                break;
        }

        $products = $query->limit($limit)
            ->offset($offset)
            ->get()
            ->map(function ($product) {
                return $this->formatProduct($product);
            });

        return response()->json([
            'success' => true,
            'data' => [
                'products' => $products,
                'pagination' => [
                    'limit' => $limit,
                    'offset' => $offset,
                    'has_more' => $products->count() === $limit,
                ]
            ]
        ]);
    }

    public function getProduct(Request $request, int $productId): JsonResponse
    {
        $product = Product::active()
            ->with(['category', 'reviews.user'])
            ->findOrFail($productId);

        // Get related products
        $relatedProducts = Product::active()
            ->where('category_id', $product->category_id)
            ->where('id', '!=', $product->id)
            ->limit(4)
            ->get()
            ->map(function ($relatedProduct) {
                return $this->formatProduct($relatedProduct);
            });

        return response()->json([
            'success' => true,
            'data' => [
                'product' => $this->formatProduct($product, true),
                'related_products' => $relatedProducts,
            ]
        ]);
    }

    public function getCart(Request $request): JsonResponse
    {
        $user = $request->user();
        $cart = $this->getOrCreateCart($user);

        $cart->load(['items.product']);

        return response()->json([
            'success' => true,
            'data' => [
                'cart' => [
                    'id' => $cart->id,
                    'total_amount' => $cart->total_amount,
                    'total_items' => $cart->total_items,
                    'items' => $cart->items->map(function ($item) {
                        return [
                            'id' => $item->id,
                            'product' => $this->formatProduct($item->product),
                            'quantity' => $item->quantity,
                            'price' => $item->price,
                            'total_price' => $item->total_price,
                        ];
                    }),
                ]
            ]
        ]);
    }

    public function addToCart(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'product_id' => 'required|exists:products,id',
            'quantity' => 'required|integer|min:1|max:10',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        $user = $request->user();
        $product = Product::active()->findOrFail($request->product_id);

        if (!$product->isInStock()) {
            return response()->json([
                'success' => false,
                'message' => 'Product is out of stock'
            ], 400);
        }

        if ($request->quantity > $product->stock_quantity) {
            return response()->json([
                'success' => false,
                'message' => 'Requested quantity exceeds available stock'
            ], 400);
        }

        $cart = $this->getOrCreateCart($user);

        DB::transaction(function () use ($cart, $product, $request) {
            $existingItem = $cart->items()->where('product_id', $product->id)->first();

            if ($existingItem) {
                $newQuantity = $existingItem->quantity + $request->quantity;
                if ($newQuantity > $product->stock_quantity) {
                    throw new \Exception('Total quantity exceeds available stock');
                }
                $existingItem->updateQuantity($newQuantity);
            } else {
                CartItem::create([
                    'cart_id' => $cart->id,
                    'product_id' => $product->id,
                    'quantity' => $request->quantity,
                    'price' => $product->getCurrentPrice(),
                    'total_price' => $product->getCurrentPrice() * $request->quantity,
                ]);
            }

            $cart->calculateTotals();
        });

        return response()->json([
            'success' => true,
            'message' => 'Product added to cart successfully'
        ]);
    }

    public function updateCartItem(Request $request, int $itemId): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'quantity' => 'required|integer|min:1|max:10',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        $user = $request->user();
        $cartItem = CartItem::whereHas('cart', function ($query) use ($user) {
            $query->where('user_id', $user->id);
        })->with('product')->findOrFail($itemId);

        if ($request->quantity > $cartItem->product->stock_quantity) {
            return response()->json([
                'success' => false,
                'message' => 'Requested quantity exceeds available stock'
            ], 400);
        }

        DB::transaction(function () use ($cartItem, $request) {
            $cartItem->updateQuantity($request->quantity);
            $cartItem->cart->calculateTotals();
        });

        return response()->json([
            'success' => true,
            'message' => 'Cart item updated successfully'
        ]);
    }

    public function removeFromCart(Request $request, int $itemId): JsonResponse
    {
        $user = $request->user();
        $cartItem = CartItem::whereHas('cart', function ($query) use ($user) {
            $query->where('user_id', $user->id);
        })->findOrFail($itemId);

        DB::transaction(function () use ($cartItem) {
            $cart = $cartItem->cart;
            $cartItem->delete();
            $cart->calculateTotals();
        });

        return response()->json([
            'success' => true,
            'message' => 'Item removed from cart successfully'
        ]);
    }

    public function checkout(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'shipping_address' => 'required|array',
            'shipping_address.name' => 'required|string|max:255',
            'shipping_address.phone' => 'required|string|max:20',
            'shipping_address.address' => 'required|string|max:500',
            'shipping_address.city' => 'required|string|max:100',
            'shipping_address.state' => 'required|string|max:100',
            'shipping_address.postal_code' => 'nullable|string|max:20',
            'billing_address' => 'nullable|array',
            'payment_method' => 'required|in:wallet,paystack,flutterwave,monnify',
            'notes' => 'nullable|string|max:1000',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        $user = $request->user();
        $cart = $this->getOrCreateCart($user);

        if ($cart->isEmpty()) {
            return response()->json([
                'success' => false,
                'message' => 'Cart is empty'
            ], 400);
        }

        $cart->load(['items.product']);

        // Validate stock availability
        foreach ($cart->items as $item) {
            if ($item->quantity > $item->product->stock_quantity) {
                return response()->json([
                    'success' => false,
                    'message' => "Insufficient stock for {$item->product->name}"
                ], 400);
            }
        }

        DB::transaction(function () use ($user, $cart, $request) {
            // Create order
            $order = Order::create([
                'user_id' => $user->id,
                'order_number' => 'ORD-' . strtoupper(Str::random(8)),
                'status' => Order::STATUS_PENDING,
                'payment_status' => Order::PAYMENT_STATUS_PENDING,
                'subtotal' => $cart->total_amount,
                'tax_amount' => $cart->total_amount * 0.075, // 7.5% VAT
                'shipping_amount' => $cart->hasPhysicalItems() ? 2000 : 0, // ₦2000 shipping
                'total_amount' => $cart->total_amount + ($cart->total_amount * 0.075) + ($cart->hasPhysicalItems() ? 2000 : 0),
                'currency' => 'NGN',
                'payment_method' => $request->payment_method,
                'shipping_address' => $request->shipping_address,
                'billing_address' => $request->billing_address ?: $request->shipping_address,
                'notes' => $request->notes,
            ]);

            // Create order items and reduce stock
            foreach ($cart->items as $item) {
                OrderItem::create([
                    'order_id' => $order->id,
                    'product_id' => $item->product_id,
                    'product_name' => $item->product->name,
                    'product_sku' => $item->product->sku,
                    'quantity' => $item->quantity,
                    'price' => $item->price,
                    'total_price' => $item->total_price,
                    'product_data' => $item->product->toArray(),
                ]);

                $item->product->reduceStock($item->quantity);
            }

            // Create payment record
            OrderPayment::create([
                'order_id' => $order->id,
                'payment_method' => $request->payment_method,
                'amount' => $order->total_amount,
                'currency' => 'NGN',
                'status' => OrderPayment::STATUS_PENDING,
            ]);

            // Clear cart
            $cart->clear();
        });

        return response()->json([
            'success' => true,
            'message' => 'Order created successfully',
            'data' => [
                'order_id' => $order->id,
                'order_number' => $order->order_number,
                'total_amount' => $order->total_amount,
                'payment_method' => $order->payment_method,
            ]
        ]);
    }

    public function getOrders(Request $request): JsonResponse
    {
        $user = $request->user();
        $status = $request->get('status');
        $limit = $request->get('limit', 20);
        $offset = $request->get('offset', 0);

        $query = Order::forUser($user)->with(['items.product']);

        if ($status) {
            $query->byStatus($status);
        }

        $orders = $query->orderBy('created_at', 'desc')
            ->limit($limit)
            ->offset($offset)
            ->get()
            ->map(function ($order) {
                return [
                    'id' => $order->id,
                    'order_number' => $order->order_number,
                    'status' => $order->status,
                    'payment_status' => $order->payment_status,
                    'shipping_status' => $order->shipping_status,
                    'total_amount' => $order->total_amount,
                    'currency' => $order->currency,
                    'items_count' => $order->getTotalItems(),
                    'created_at' => $order->created_at,
                    'items' => $order->items->map(function ($item) {
                        return [
                            'id' => $item->id,
                            'product' => [
                                'id' => $item->product->id,
                                'name' => $item->product_name,
                                'sku' => $item->product_sku,
                                'image' => $item->product->images[0] ?? null,
                            ],
                            'quantity' => $item->quantity,
                            'price' => $item->price,
                            'total_price' => $item->total_price,
                        ];
                    }),
                ];
            });

        return response()->json([
            'success' => true,
            'data' => [
                'orders' => $orders,
                'pagination' => [
                    'limit' => $limit,
                    'offset' => $offset,
                    'has_more' => $orders->count() === $limit,
                ]
            ]
        ]);
    }

    public function getOrder(Request $request, int $orderId): JsonResponse
    {
        $user = $request->user();
        $order = Order::forUser($user)
            ->with(['items.product', 'payments'])
            ->findOrFail($orderId);

        return response()->json([
            'success' => true,
            'data' => [
                'order' => [
                    'id' => $order->id,
                    'order_number' => $order->order_number,
                    'status' => $order->status,
                    'payment_status' => $order->payment_status,
                    'shipping_status' => $order->shipping_status,
                    'subtotal' => $order->subtotal,
                    'tax_amount' => $order->tax_amount,
                    'shipping_amount' => $order->shipping_amount,
                    'discount_amount' => $order->discount_amount,
                    'total_amount' => $order->total_amount,
                    'currency' => $order->currency,
                    'payment_method' => $order->payment_method,
                    'shipping_address' => $order->shipping_address,
                    'billing_address' => $order->billing_address,
                    'tracking_number' => $order->tracking_number,
                    'notes' => $order->notes,
                    'created_at' => $order->created_at,
                    'shipped_at' => $order->shipped_at,
                    'delivered_at' => $order->delivered_at,
                    'items' => $order->items->map(function ($item) {
                        return [
                            'id' => $item->id,
                            'product' => $this->formatProduct($item->product),
                            'quantity' => $item->quantity,
                            'price' => $item->price,
                            'total_price' => $item->total_price,
                        ];
                    }),
                    'payments' => $order->payments->map(function ($payment) {
                        return [
                            'id' => $payment->id,
                            'payment_method' => $payment->payment_method,
                            'amount' => $payment->amount,
                            'status' => $payment->status,
                            'processed_at' => $payment->processed_at,
                        ];
                    }),
                ]
            ]
        ]);
    }

    public function addReview(Request $request, int $productId): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'rating' => 'required|integer|min:1|max:5',
            'title' => 'nullable|string|max:255',
            'comment' => 'nullable|string|max:1000',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        $user = $request->user();
        $product = Product::active()->findOrFail($productId);

        // Check if user has purchased this product
        $hasPurchased = Order::forUser($user)
            ->whereHas('items', function ($query) use ($productId) {
                $query->where('product_id', $productId);
            })
            ->where('status', Order::STATUS_DELIVERED)
            ->exists();

        // Check if user already reviewed this product
        $existingReview = ProductReview::where('user_id', $user->id)
            ->where('product_id', $productId)
            ->first();

        if ($existingReview) {
            return response()->json([
                'success' => false,
                'message' => 'You have already reviewed this product'
            ], 400);
        }

        $review = ProductReview::create([
            'user_id' => $user->id,
            'product_id' => $productId,
            'rating' => $request->rating,
            'title' => $request->title,
            'comment' => $request->comment,
            'is_verified_purchase' => $hasPurchased,
            'is_approved' => true, // Auto-approve for now
        ]);

        // Award XP for review
        $this->gamificationService->addXP($user, 20, 'product_review');

        return response()->json([
            'success' => true,
            'message' => 'Review added successfully',
            'data' => [
                'review' => [
                    'id' => $review->id,
                    'rating' => $review->rating,
                    'title' => $review->title,
                    'comment' => $review->comment,
                    'is_verified_purchase' => $review->is_verified_purchase,
                    'created_at' => $review->created_at,
                ]
            ]
        ]);
    }

    private function getOrCreateCart(User $user): Cart
    {
        return Cart::forUser($user)->active()->first() ?: Cart::create([
            'user_id' => $user->id,
            'expires_at' => now()->addDays(30),
        ]);
    }

    private function formatProduct(Product $product, bool $detailed = false): array
    {
        $data = [
            'id' => $product->id,
            'name' => $product->name,
            'description' => $product->description,
            'short_description' => $product->short_description,
            'sku' => $product->sku,
            'category' => [
                'id' => $product->category->id,
                'name' => $product->category->name,
                'slug' => $product->category->slug,
            ],
            'brand' => $product->brand,
            'price' => $product->price,
            'sale_price' => $product->sale_price,
            'current_price' => $product->getCurrentPrice(),
            'discount_percentage' => $product->getDiscountPercentage(),
            'is_on_sale' => $product->isOnSale(),
            'stock_quantity' => $product->stock_quantity,
            'is_in_stock' => $product->isInStock(),
            'is_low_stock' => $product->isLowStock(),
            'images' => $product->images,
            'features' => $product->features,
            'is_digital' => $product->is_digital,
            'requires_shipping' => $product->requires_shipping,
            'average_rating' => $product->getAverageRating(),
            'reviews_count' => $product->getReviewsCount(),
        ];

        if ($detailed) {
            $data['specifications'] = $product->specifications;
            $data['weight'] = $product->weight;
            $data['dimensions'] = $product->dimensions;
            $data['tax_rate'] = $product->tax_rate;
            $data['tags'] = $product->tags;
        }

        return $data;
    }
}
