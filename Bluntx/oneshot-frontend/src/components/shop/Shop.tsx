import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiService } from '../../services/api';
import { useFeedback } from '../../contexts/FeedbackContext';
import { 
  GlassCard, 
  AnimatedButton, 
  PageTransition, 
  PremiumCard,
  PremiumBadge,
  PremiumLoadingSpinner 
} from '../ui';
import { motion } from 'framer-motion';
import { CreditCard, Funnel, Heart, MagnifyingGlass, Minus, Package, Plus, ShoppingBag, ShoppingCart, Trash, Truck, Star } from 'phosphor-react';

interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  image: string;
  rating: number;
  reviews_count: number;
  stock: number;
  is_featured: boolean;
  tags: string[];
}

interface CartItem {
  id: string;
  product_id: string;
  quantity: number;
  product: Product;
}

interface Category {
  id: string;
  name: string;
  description: string;
  product_count: number;
}

const Shop: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'products' | 'cart' | 'orders'>('products');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'name' | 'price' | 'rating' | 'newest'>('newest');
  const [showFilters, setShowFilters] = useState(false);
  const { showSuccess, showError } = useFeedback();
  const queryClient = useQueryClient();

  // Fetch products
  const { data: productsData, isLoading: productsLoading } = useQuery({
    queryKey: ['shop-products', selectedCategory, searchQuery, sortBy],
    queryFn: () => apiService.get('/shop/products', {
      category: selectedCategory !== 'all' ? selectedCategory : undefined,
      search: searchQuery || undefined,
      sort: sortBy
    }),
  });

  // Fetch categories
  const { data: categoriesData } = useQuery({
    queryKey: ['shop-categories'],
    queryFn: () => apiService.get('/shop/categories'),
  });

  // Fetch cart
  const { data: cartData, isLoading: cartLoading } = useQuery({
    queryKey: ['shop-cart'],
    queryFn: () => apiService.get('/shop/cart'),
  });

  // Fetch orders
  const { data: ordersData, isLoading: ordersLoading } = useQuery({
    queryKey: ['shop-orders'],
    queryFn: () => apiService.get('/shop/orders'),
  });

  const products: Product[] = productsData?.data || [];
  const categories: Category[] = categoriesData?.data || [];
  const cartItems: CartItem[] = cartData?.data?.items || [];
  const orders = ordersData?.data || [];

  // Add to cart mutation
  const addToCartMutation = useMutation({
    mutationFn: ({ productId, quantity }: { productId: string; quantity: number }) =>
      apiService.post('/shop/cart/add', { product_id: productId, quantity }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['shop-cart'] });
      showSuccess('Added to cart!');
    },
    onError: (error: any) => {
      showError(error.message || 'Failed to add to cart');
    },
  });

  // Update cart item mutation
  const updateCartItemMutation = useMutation({
    mutationFn: ({ itemId, quantity }: { itemId: string; quantity: number }) =>
      apiService.put(`/shop/cart/items/${itemId}`, { quantity }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['shop-cart'] });
    },
    onError: (error: any) => {
      showError(error.message || 'Failed to update cart');
    },
  });

  // Remove from cart mutation
  const removeFromCartMutation = useMutation({
    mutationFn: (itemId: string) =>
      apiService.delete(`/shop/cart/items/${itemId}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['shop-cart'] });
      showSuccess('Removed from cart');
    },
    onError: (error: any) => {
      showError(error.message || 'Failed to remove from cart');
    },
  });

  // Checkout mutation
  const checkoutMutation = useMutation({
    mutationFn: () => apiService.post('/shop/checkout'),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['shop-cart', 'shop-orders'] });
      showSuccess('Order placed successfully!');
      setActiveTab('orders');
    },
    onError: (error: any) => {
      showError(error.message || 'Checkout failed');
    },
  });

  const handleAddToCart = (productId: string) => {
    addToCartMutation.mutate({ productId, quantity: 1 });
  };

  const handleUpdateQuantity = (itemId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCartMutation.mutate(itemId);
    } else {
      updateCartItemMutation.mutate({ itemId, quantity });
    }
  };

  const handleCheckout = () => {
    checkoutMutation.mutate();
  };

  const getCartTotal = () => {
    return cartItems.reduce((total, item) => total + (item.product.price * item.quantity), 0);
  };

  const getCartItemCount = () => {
    return cartItems.reduce((total, item) => total + item.quantity, 0);
  };

  const renderProducts = () => (
    <div className="space-y-6">
      {/* Search and Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="flex-1 relative">
          <MagnifyingGlass className="absolute left-3 top-1/2 transform -translate-y-1/2 text-oneshot-text-muted w-5 h-5" />
          <input
            type="text"
            placeholder="Search products..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-3 bg-oneshot-card border border-oneshot-border rounded-lg text-oneshot-text placeholder-oneshot-text-muted focus:outline-none focus:ring-2 focus:ring-oneshot-primary"
          />
        </div>
        <button
          onClick={() => setShowFilters(!showFilters)}
          className="px-4 py-3 bg-oneshot-card border border-oneshot-border rounded-lg text-oneshot-text hover:bg-oneshot-hover transition-colors flex items-center gap-2"
        >
          <Funnel className="w-5 h-5" />
          Filters
        </button>
      </div>

      {/* Category Tabs */}
      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => setSelectedCategory('all')}
          className={`px-4 py-2 rounded-lg transition-colors ${
            selectedCategory === 'all'
              ? 'bg-oneshot-primary text-white'
              : 'bg-oneshot-card text-oneshot-text hover:bg-oneshot-hover'
          }`}
        >
          All Products
        </button>
        {categories.map((category) => (
          <button
            key={category.id}
            onClick={() => setSelectedCategory(category.id)}
            className={`px-4 py-2 rounded-lg transition-colors ${
              selectedCategory === category.id
                ? 'bg-oneshot-primary text-white'
                : 'bg-oneshot-card text-oneshot-text hover:bg-oneshot-hover'
            }`}
          >
            {category.name} ({category.product_count})
          </button>
        ))}
      </div>

      {/* Sort Options */}
      <div className="flex items-center gap-4">
        <span className="text-oneshot-text-muted">Sort by:</span>
        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value as any)}
          className="px-3 py-2 bg-oneshot-card border border-oneshot-border rounded-lg text-oneshot-text focus:outline-none focus:ring-2 focus:ring-oneshot-primary"
        >
          <option value="newest">Newest</option>
          <option value="name">Name</option>
          <option value="price">Price</option>
          <option value="rating">Rating</option>
        </select>
      </div>

      {/* Products Grid */}
      {productsLoading ? (
        <div className="flex justify-center py-12">
          <PremiumLoadingSpinner />
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {products.map((product) => (
            <motion.div
              key={product.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
            >
              <PremiumCard className="h-full">
                <div className="relative">
                  <img
                    src={product.image}
                    alt={product.name}
                    className="w-full h-48 object-cover rounded-lg mb-4"
                  />
                  {product.is_featured && (
                    <PremiumBadge className="absolute top-2 left-2">
                      Featured
                    </PremiumBadge>
                  )}
                  <button className="absolute top-2 right-2 p-2 bg-black/50 rounded-full text-white hover:bg-black/70 transition-colors">
                    <Heart className="w-4 h-4" />
                  </button>
                </div>

                <div className="space-y-3">
                  <div>
                    <h3 className="font-semibold text-oneshot-text">{product.name}</h3>
                    <p className="text-sm text-oneshot-text-muted line-clamp-2">
                      {product.description}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <div className="flex items-center gap-1">
                      {[...Array(5)].map((_, i) => (
                        <Star
                          key={i}
                          className={`w-4 h-4 ${
                            i < Math.floor(product.rating)
                              ? 'text-yellow-400 fill-current'
                              : 'text-gray-400'
                          }`}
                        />
                      ))}
                    </div>
                    <span className="text-sm text-oneshot-text-muted">
                      ({product.reviews_count})
                    </span>
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-lg font-bold text-oneshot-primary">
                        ₦{product.price.toLocaleString()}
                      </span>
                      {product.stock < 10 && (
                        <span className="text-sm text-orange-500 ml-2">
                          Only {product.stock} left!
                        </span>
                      )}
                    </div>
                  </div>

                  <AnimatedButton
                    onClick={() => handleAddToCart(product.id)}
                    disabled={product.stock === 0}
                    className="w-full"
                  >
                    <ShoppingBag className="w-4 h-4 mr-2" />
                    {product.stock === 0 ? 'Out of Stock' : 'Add to Cart'}
                  </AnimatedButton>
                </div>
              </PremiumCard>
            </motion.div>
          ))}
        </div>
      )}

      {products.length === 0 && !productsLoading && (
        <div className="text-center py-12">
          <Package className="w-16 h-16 text-oneshot-text-muted mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-oneshot-text mb-2">No products found</h3>
          <p className="text-oneshot-text-muted">Try adjusting your search or filters</p>
        </div>
      )}
    </div>
  );

  const renderCart = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-oneshot-text">Shopping Cart</h2>
        <span className="text-oneshot-text-muted">
          {getCartItemCount()} item{getCartItemCount() !== 1 ? 's' : ''}
        </span>
      </div>

      {cartLoading ? (
        <div className="flex justify-center py-12">
          <PremiumLoadingSpinner />
        </div>
      ) : cartItems.length === 0 ? (
        <div className="text-center py-12">
          <ShoppingCart className="w-16 h-16 text-oneshot-text-muted mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-oneshot-text mb-2">Your cart is empty</h3>
          <p className="text-oneshot-text-muted mb-4">Add some products to get started</p>
          <AnimatedButton onClick={() => setActiveTab('products')}>
            Continue Shopping
          </AnimatedButton>
        </div>
      ) : (
        <>
          <div className="space-y-4">
            {cartItems.map((item) => (
              <GlassCard key={item.id} className="p-4">
                <div className="flex items-center gap-4">
                  <img
                    src={item.product.image}
                    alt={item.product.name}
                    className="w-16 h-16 object-cover rounded-lg"
                  />
                  <div className="flex-1">
                    <h3 className="font-semibold text-oneshot-text">{item.product.name}</h3>
                    <p className="text-oneshot-text-muted">₦{item.product.price.toLocaleString()}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleUpdateQuantity(item.id, item.quantity - 1)}
                      className="p-1 rounded-full hover:bg-oneshot-hover transition-colors"
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    <span className="px-3 py-1 bg-oneshot-card rounded-lg min-w-[3rem] text-center">
                      {item.quantity}
                    </span>
                    <button
                      onClick={() => handleUpdateQuantity(item.id, item.quantity + 1)}
                      className="p-1 rounded-full hover:bg-oneshot-hover transition-colors"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                  <button
                    onClick={() => removeFromCartMutation.mutate(item.id)}
                    className="p-2 text-red-500 hover:bg-red-500/10 rounded-full transition-colors"
                  >
                    <Trash className="w-4 h-4" />
                  </button>
                </div>
              </GlassCard>
            ))}
          </div>

          <GlassCard className="p-6">
            <div className="space-y-4">
              <div className="flex justify-between text-lg">
                <span className="text-oneshot-text">Total:</span>
                <span className="font-bold text-oneshot-primary">
                  ₦{getCartTotal().toLocaleString()}
                </span>
              </div>
              <AnimatedButton
                onClick={handleCheckout}
                disabled={checkoutMutation.isPending}
                className="w-full"
              >
                <CreditCard className="w-4 h-4 mr-2" />
                {checkoutMutation.isPending ? 'Processing...' : 'Checkout'}
              </AnimatedButton>
            </div>
          </GlassCard>
        </>
      )}
    </div>
  );

  const renderOrders = () => (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-oneshot-text">Order History</h2>

      {ordersLoading ? (
        <div className="flex justify-center py-12">
          <PremiumLoadingSpinner />
        </div>
      ) : orders.length === 0 ? (
        <div className="text-center py-12">
          <Truck className="w-16 h-16 text-oneshot-text-muted mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-oneshot-text mb-2">No orders yet</h3>
          <p className="text-oneshot-text-muted mb-4">Your order history will appear here</p>
          <AnimatedButton onClick={() => setActiveTab('products')}>
            Start Shopping
          </AnimatedButton>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order: any) => (
            <GlassCard key={order.id} className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="font-semibold text-oneshot-text">Order #{order.id}</h3>
                  <p className="text-sm text-oneshot-text-muted">
                    {new Date(order.created_at).toLocaleDateString()}
                  </p>
                </div>
                <PremiumBadge
                  className={
                    order.status === 'completed'
                      ? 'bg-green-500'
                      : order.status === 'pending'
                      ? 'bg-yellow-500'
                      : 'bg-red-500'
                  }
                >
                  {order.status}
                </PremiumBadge>
              </div>
              <div className="space-y-2">
                {order.items.map((item: any) => (
                  <div key={item.id} className="flex justify-between text-sm">
                    <span className="text-oneshot-text">
                      {item.product.name} x {item.quantity}
                    </span>
                    <span className="text-oneshot-text-muted">
                      ₦{(item.product.price * item.quantity).toLocaleString()}
                    </span>
                  </div>
                ))}
              </div>
              <div className="flex justify-between items-center mt-4 pt-4 border-t border-oneshot-border">
                <span className="font-semibold text-oneshot-text">Total:</span>
                <span className="font-bold text-oneshot-primary">
                  ₦{order.total_amount.toLocaleString()}
                </span>
              </div>
            </GlassCard>
          ))}
        </div>
      )}
    </div>
  );

  return (
    <PageTransition>
      <div className="min-h-screen bg-oneshot-bg">
        <div className="container mx-auto px-4 py-8">
          {/* Header */}
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-3xl font-bold text-oneshot-text mb-2">ONESHOT Shop</h1>
              <p className="text-oneshot-text-muted">
                Premium pool equipment, accessories, and merchandise
              </p>
            </div>
            <div className="flex items-center gap-4">
              <button
                onClick={() => setActiveTab('cart')}
                className="relative p-3 bg-oneshot-card border border-oneshot-border rounded-lg hover:bg-oneshot-hover transition-colors"
              >
                <ShoppingCart className="w-6 h-6 text-oneshot-text" />
                {getCartItemCount() > 0 && (
                  <span className="absolute -top-2 -right-2 bg-oneshot-primary text-white text-xs rounded-full w-6 h-6 flex items-center justify-center">
                    {getCartItemCount()}
                  </span>
                )}
              </button>
            </div>
          </div>

          {/* Tabs */}
          <div className="flex gap-1 mb-8 bg-oneshot-card p-1 rounded-lg w-fit">
            {[
              { key: 'products', label: 'Products', icon: Package },
              { key: 'cart', label: 'Cart', icon: ShoppingCart },
              { key: 'orders', label: 'Orders', icon: Truck },
            ].map(({ key, label, icon: IconComponent }) => (
              <button
                key={key}
                onClick={() => setActiveTab(key as any)}
                className={`flex items-center gap-2 px-4 py-2 rounded-md transition-colors ${
                  activeTab === key
                    ? 'bg-oneshot-primary text-white'
                    : 'text-oneshot-text hover:bg-oneshot-hover'
                }`}
              >
                <IconComponent className="w-4 h-4" />
                {label}
              </button>
            ))}
          </div>

          {/* Content */}
          {activeTab === 'products' && renderProducts()}
          {activeTab === 'cart' && renderCart()}
          {activeTab === 'orders' && renderOrders()}
        </div>
      </div>
    </PageTransition>
  );
};

export default Shop;
