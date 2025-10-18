import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ShoppingCart, 
  Heart, 
  Star, 
  Eye, 
  Share, 
  Funnel, 
  MagnifyingGlass,
  Plus,
  Minus,
  Check,
  Truck,
  Shield,
  ArrowCounterClockwise,
  Camera,
  Cube,
  ArrowsClockwise
} from 'phosphor-react';
import { 
  GlassCard, 
  AnimatedButton, 
  PremiumTypography,
  PremiumLoadingSpinner,
  FloatingActionButton
} from './index';

interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  originalPrice?: number;
  images: string[];
  category: string;
  brand: string;
  rating: number;
  reviews: number;
  inStock: boolean;
  features: string[];
  specifications: Record<string, string>;
  has3D?: boolean;
  hasAR?: boolean;
  isNew?: boolean;
  isOnSale?: boolean;
  discount?: number;
}

interface ShopProps {
  className?: string;
}

const sampleProducts: Product[] = [
  {
    id: '1',
    name: 'Professional Pool Cue Stick',
    description: 'High-quality maple wood cue with leather grip and precision tip',
    price: 45000,
    originalPrice: 60000,
    images: ['/api/placeholder/400/300', '/api/placeholder/400/300'],
    category: 'Cues',
    brand: 'Predator',
    rating: 4.8,
    reviews: 124,
    inStock: true,
    features: ['Maple Wood', 'Leather Grip', 'Precision Tip', 'Professional Grade'],
    specifications: {
      'Length': '58 inches',
      'Weight': '19 oz',
      'Tip Size': '13mm',
      'Material': 'Maple Wood'
    },
    has3D: true,
    hasAR: true,
    isOnSale: true,
    discount: 25
  },
  {
    id: '2',
    name: 'Nigerian Pool Table',
    description: 'Premium 9-foot pool table with Nigerian green felt',
    price: 850000,
    images: ['/api/placeholder/400/300'],
    category: 'Tables',
    brand: 'Brunswick',
    rating: 4.9,
    reviews: 89,
    inStock: true,
    features: ['9-Foot Size', 'Nigerian Green Felt', 'Solid Wood Frame', 'Professional Rails'],
    specifications: {
      'Size': '9 feet',
      'Felt Color': 'Nigerian Green',
      'Frame': 'Solid Wood',
      'Pockets': '6 Professional'
    },
    has3D: true,
    hasAR: true,
    isNew: true
  },
  {
    id: '3',
    name: 'Pool Ball Set',
    description: 'Tournament-grade pool balls with Nigerian flag colors',
    price: 25000,
    images: ['/api/placeholder/400/300'],
    category: 'Balls',
    brand: 'Aramith',
    rating: 4.7,
    reviews: 203,
    inStock: true,
    features: ['Tournament Grade', 'Nigerian Colors', 'Precision Weight', 'Durable'],
    specifications: {
      'Material': 'Phenolic Resin',
      'Weight': '2.25 oz each',
      'Diameter': '2.25 inches',
      'Set': '16 balls'
    },
    has3D: true
  }
];

const categories = ['All', 'Cues', 'Tables', 'Balls', 'Accessories', 'Clothing'];

export const PremiumShop: React.FC<ShopProps> = ({ className = '' }) => {
  const [products, setProducts] = useState<Product[]>(sampleProducts);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [showProductModal, setShowProductModal] = useState(false);
  const [showARView, setShowARView] = useState(false);
  const [show3DView, setShow3DView] = useState(false);
  const [cart, setCart] = useState<{ product: Product; quantity: number }[]>([]);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [sortBy, setSortBy] = useState<'price' | 'rating' | 'newest'>('newest');

  const filteredProducts = products.filter(product => {
    const matchesCategory = selectedCategory === 'All' || product.category === selectedCategory;
    const matchesSearch = product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         product.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const addToCart = (product: Product) => {
    setCart(prev => {
      const existing = prev.find(item => item.product.id === product.id);
      if (existing) {
        return prev.map(item => 
          item.product.id === product.id 
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [...prev, { product, quantity: 1 }];
    });
  };

  const toggleWishlist = (productId: string) => {
    setWishlist(prev => 
      prev.includes(productId) 
        ? prev.filter(id => id !== productId)
        : [...prev, productId]
    );
  };

  const openProductModal = (product: Product) => {
    setSelectedProduct(product);
    setShowProductModal(true);
  };

  return (
    <div className={`min-h-screen bg-oneshot-bg ${className}`}>
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <PremiumTypography variant="h1" className="mb-2">
              OneShot Shop
            </PremiumTypography>
            <PremiumTypography variant="body" color="muted">
              Premium pool equipment and accessories
            </PremiumTypography>
          </div>
          <div className="flex items-center gap-4">
            <AnimatedButton variant="secondary" className="flex items-center gap-2">
              <ShoppingCart className="w-4 h-4" />
              Cart ({cart.reduce((sum, item) => sum + item.quantity, 0)})
            </AnimatedButton>
          </div>
        </div>

        {/* Search and Filters */}
        <GlassCard className="p-6 mb-8">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <MagnifyingGlass className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-oneshot-text-muted" />
                <input
                  type="text"
                  placeholder="Search products..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 bg-oneshot-card border border-oneshot-border rounded-lg text-oneshot-text focus:outline-none focus:ring-2 focus:ring-oneshot-primary"
                />
              </div>
            </div>
            <div className="flex gap-2">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                className="px-3 py-2 bg-oneshot-card border border-oneshot-border rounded-lg text-oneshot-text focus:outline-none focus:ring-2 focus:ring-oneshot-primary"
              >
                <option value="newest">Newest</option>
                <option value="price">Price</option>
                <option value="rating">Rating</option>
              </select>
            </div>
          </div>
        </GlassCard>

        {/* Categories */}
        <div className="flex flex-wrap gap-2 mb-8">
          {categories.map((category) => (
            <AnimatedButton
              key={category}
              variant={selectedCategory === category ? 'primary' : 'secondary'}
              onClick={() => setSelectedCategory(category)}
              className="text-sm"
            >
              {category}
            </AnimatedButton>
          ))}
        </div>

        {/* Products Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredProducts.map((product, index) => (
            <motion.div
              key={product.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <ProductCard
                product={product}
                onView={() => openProductModal(product)}
                onAddToCart={() => addToCart(product)}
                onToggleWishlist={() => toggleWishlist(product.id)}
                isInWishlist={wishlist.includes(product.id)}
              />
            </motion.div>
          ))}
        </div>

        {/* Product Modal */}
        <AnimatePresence>
          {showProductModal && selectedProduct && (
            <ProductModal
              product={selectedProduct}
              onClose={() => setShowProductModal(false)}
              onAddToCart={() => addToCart(selectedProduct)}
              onToggleWishlist={() => toggleWishlist(selectedProduct.id)}
              isInWishlist={wishlist.includes(selectedProduct.id)}
              onShow3D={() => setShow3DView(true)}
              onShowAR={() => setShowARView(true)}
            />
          )}
        </AnimatePresence>

        {/* 3D View Modal */}
        <AnimatePresence>
          {show3DView && selectedProduct && (
            <ThreeDViewModal
              product={selectedProduct}
              onClose={() => setShow3DView(false)}
            />
          )}
        </AnimatePresence>

        {/* AR View Modal */}
        <AnimatePresence>
          {showARView && selectedProduct && (
            <ARViewModal
              product={selectedProduct}
              onClose={() => setShowARView(false)}
            />
          )}
        </AnimatePresence>
      </div>

      {/* Floating Action Buttons */}
      <FloatingActionButton
        position="bottom-right"
        onClick={() => {/* Navigate to cart */}}
        className="mr-20"
      >
        <ShoppingCart className="w-6 h-6" />
      </FloatingActionButton>
    </div>
  );
};

// Product Card Component
const ProductCard: React.FC<{
  product: Product;
  onView: () => void;
  onAddToCart: () => void;
  onToggleWishlist: () => void;
  isInWishlist: boolean;
}> = ({ product, onView, onAddToCart, onToggleWishlist, isInWishlist }) => (
  <GlassCard className="group cursor-pointer" onClick={onView} hoverable>
    <div className="relative">
      <div className="aspect-square bg-oneshot-card-light rounded-lg mb-4 overflow-hidden">
        <img
          src={product.images[0]}
          alt={product.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
        />
      </div>
      
      {/* Badges */}
      <div className="absolute top-2 left-2 flex gap-2">
        {product.isNew && (
          <span className="px-2 py-1 bg-oneshot-primary text-white text-xs rounded-full font-medium">
            New
          </span>
        )}
        {product.isOnSale && (
          <span className="px-2 py-1 bg-oneshot-danger text-white text-xs rounded-full font-medium">
            -{product.discount}%
          </span>
        )}
      </div>

      {/* Wishlist Button */}
      <button
        onClick={(e) => {
          e.stopPropagation();
          onToggleWishlist();
        }}
        className="absolute top-2 right-2 p-2 bg-oneshot-card/80 backdrop-blur-sm rounded-full hover:bg-oneshot-hover transition-colors"
      >
        <Heart 
          className={`w-4 h-4 ${isInWishlist ? 'text-oneshot-danger fill-current' : 'text-oneshot-text-muted'}`} 
        />
      </button>

      {/* 3D/AR Indicators */}
      <div className="absolute bottom-2 right-2 flex gap-1">
        {product.has3D && (
          <div className="p-1 bg-oneshot-primary/20 rounded">
            <Cube className="w-3 h-3 text-oneshot-primary" />
          </div>
        )}
        {product.hasAR && (
          <div className="p-1 bg-oneshot-accent/20 rounded">
            <Camera className="w-3 h-3 text-oneshot-accent" />
          </div>
        )}
      </div>
    </div>

    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <PremiumTypography variant="h6" className="line-clamp-1">
          {product.name}
        </PremiumTypography>
        <div className="flex items-center gap-1">
          <Star className="w-4 h-4 text-yellow-500 fill-current" />
          <span className="text-sm text-oneshot-text-muted">{product.rating}</span>
        </div>
      </div>

      <PremiumTypography variant="body-sm" color="muted" className="line-clamp-2">
        {product.description}
      </PremiumTypography>

      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <PremiumTypography variant="h6" className="text-oneshot-primary">
            ₦{product.price.toLocaleString()}
          </PremiumTypography>
          {product.originalPrice && (
            <PremiumTypography variant="body-sm" color="muted" className="line-through">
              ₦{product.originalPrice.toLocaleString()}
            </PremiumTypography>
          )}
        </div>
        <AnimatedButton
          size="sm"
          onClick={() => onAddToCart()}
          disabled={!product.inStock}
        >
          {product.inStock ? 'Add to Cart' : 'Out of Stock'}
        </AnimatedButton>
      </div>
    </div>
  </GlassCard>
);

// Product Modal Component
const ProductModal: React.FC<{
  product: Product;
  onClose: () => void;
  onAddToCart: () => void;
  onToggleWishlist: () => void;
  isInWishlist: boolean;
  onShow3D: () => void;
  onShowAR: () => void;
}> = ({ product, onClose, onAddToCart, onToggleWishlist, isInWishlist, onShow3D, onShowAR }) => {
  const [selectedImage, setSelectedImage] = useState(0);
  const [quantity, setQuantity] = useState(1);

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        transition={{ duration: 0.3 }}
        className="w-full max-w-6xl max-h-[90vh] overflow-y-auto"
      >
        <GlassCard className="p-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Product Images */}
            <div className="space-y-4">
              <div className="aspect-square bg-oneshot-card-light rounded-lg overflow-hidden">
                <img
                  src={product.images[selectedImage]}
                  alt={product.name}
                  className="w-full h-full object-cover"
                />
              </div>
              
              {product.images.length > 1 && (
                <div className="flex gap-2">
                  {product.images.map((image, index) => (
                    <button
                      key={index}
                      onClick={() => setSelectedImage(index)}
                      className={`w-16 h-16 rounded-lg overflow-hidden border-2 ${
                        selectedImage === index ? 'border-oneshot-primary' : 'border-oneshot-border'
                      }`}
                    >
                      <img src={image} alt={`${product.name} ${index + 1}`} className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              )}

              {/* 3D/AR Buttons */}
              <div className="flex gap-2">
                {product.has3D && (
                  <AnimatedButton
                    variant="secondary"
                    onClick={onShow3D}
                    className="flex items-center gap-2"
                  >
                    <Cube className="w-4 h-4" />
                    3D View
                  </AnimatedButton>
                )}
                {product.hasAR && (
                  <AnimatedButton
                    variant="secondary"
                    onClick={onShowAR}
                    className="flex items-center gap-2"
                  >
                    <Camera className="w-4 h-4" />
                    AR Try-On
                  </AnimatedButton>
                )}
              </div>
            </div>

            {/* Product Details */}
            <div className="space-y-6">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <PremiumTypography variant="h2">{product.name}</PremiumTypography>
                  <button
                    onClick={onToggleWishlist}
                    className="p-2 hover:bg-oneshot-hover rounded-full transition-colors"
                  >
                    <Heart 
                      className={`w-5 h-5 ${isInWishlist ? 'text-oneshot-danger fill-current' : 'text-oneshot-text-muted'}`} 
                    />
                  </button>
                </div>
                
                <div className="flex items-center gap-4 mb-4">
                  <div className="flex items-center gap-1">
                    <Star className="w-4 h-4 text-yellow-500 fill-current" />
                    <span className="text-oneshot-text">{product.rating}</span>
                    <span className="text-oneshot-text-muted">({product.reviews} reviews)</span>
                  </div>
                  <span className="text-oneshot-text-muted">•</span>
                  <span className="text-oneshot-text-muted">{product.brand}</span>
                </div>

                <PremiumTypography variant="body" color="muted" className="mb-4">
                  {product.description}
                </PremiumTypography>

                <div className="flex items-center gap-4 mb-6">
                  <PremiumTypography variant="h3" className="text-oneshot-primary">
                    ₦{product.price.toLocaleString()}
                  </PremiumTypography>
                  {product.originalPrice && (
                    <PremiumTypography variant="h6" color="muted" className="line-through">
                      ₦{product.originalPrice.toLocaleString()}
                    </PremiumTypography>
                  )}
                </div>
              </div>

              {/* Quantity Selector */}
              <div className="flex items-center gap-4">
                <PremiumTypography variant="h6">Quantity:</PremiumTypography>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="p-2 bg-oneshot-card border border-oneshot-border rounded-lg hover:bg-oneshot-hover transition-colors"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="w-12 text-center font-medium">{quantity}</span>
                  <button
                    onClick={() => setQuantity(quantity + 1)}
                    className="p-2 bg-oneshot-card border border-oneshot-border rounded-lg hover:bg-oneshot-hover transition-colors"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Add to Cart */}
              <AnimatedButton
                onClick={onAddToCart}
                disabled={!product.inStock}
                className="w-full flex items-center justify-center gap-2"
              >
                <ShoppingCart className="w-4 h-4" />
                {product.inStock ? 'Add to Cart' : 'Out of Stock'}
              </AnimatedButton>

              {/* Features */}
              <div>
                <PremiumTypography variant="h6" className="mb-3">Features:</PremiumTypography>
                <div className="grid grid-cols-2 gap-2">
                  {product.features.map((feature, index) => (
                    <div key={index} className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-oneshot-success" />
                      <PremiumTypography variant="body-sm">{feature}</PremiumTypography>
                    </div>
                  ))}
                </div>
              </div>

              {/* Specifications */}
              <div>
                <PremiumTypography variant="h6" className="mb-3">Specifications:</PremiumTypography>
                <div className="space-y-2">
                  {Object.entries(product.specifications).map(([key, value]) => (
                    <div key={key} className="flex justify-between">
                      <PremiumTypography variant="body-sm" color="muted">{key}:</PremiumTypography>
                      <PremiumTypography variant="body-sm">{value}</PremiumTypography>
                    </div>
                  ))}
                </div>
              </div>

              {/* Shipping Info */}
              <div className="grid grid-cols-3 gap-4 pt-4 border-t border-oneshot-border">
                <div className="text-center">
                  <Truck className="w-6 h-6 text-oneshot-primary mx-auto mb-2" />
                  <PremiumTypography variant="caption">Free Shipping</PremiumTypography>
                </div>
                <div className="text-center">
                  <Shield className="w-6 h-6 text-oneshot-success mx-auto mb-2" />
                  <PremiumTypography variant="caption">Warranty</PremiumTypography>
                </div>
                <div className="text-center">
                  <ArrowCounterClockwise className="w-6 h-6 text-oneshot-accent mx-auto mb-2" />
                  <PremiumTypography variant="caption">Returns</PremiumTypography>
                </div>
              </div>
            </div>
          </div>

          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-2 bg-oneshot-card/80 backdrop-blur-sm rounded-full hover:bg-oneshot-hover transition-colors"
          >
            <span className="text-oneshot-text-muted">×</span>
          </button>
        </GlassCard>
      </motion.div>
    </div>
  );
};

// 3D View Modal
const ThreeDViewModal: React.FC<{
  product: Product;
  onClose: () => void;
}> = ({ product, onClose }) => (
  <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
    <motion.div
      initial={{ scale: 0.9, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      exit={{ scale: 0.9, opacity: 0 }}
      transition={{ duration: 0.3 }}
      className="w-full max-w-4xl max-h-[90vh]"
    >
      <GlassCard className="p-8">
        <div className="text-center mb-6">
          <PremiumTypography variant="h2" className="mb-2">
            {product.name} - 3D View
          </PremiumTypography>
          <PremiumTypography variant="body" color="muted">
            Interactive 3D model (Coming Soon)
          </PremiumTypography>
        </div>
        
        <div className="aspect-video bg-oneshot-card-light rounded-lg flex items-center justify-center mb-6">
          <div className="text-center">
            <Cube className="w-16 h-16 text-oneshot-primary mx-auto mb-4" />
            <PremiumTypography variant="h6" color="muted">
              3D Model Loading...
            </PremiumTypography>
            <PremiumTypography variant="body-sm" color="muted" className="mt-2">
              This feature will allow you to rotate and examine the product in 3D
            </PremiumTypography>
          </div>
        </div>

        <div className="flex justify-center gap-4">
          <AnimatedButton variant="secondary" onClick={onClose}>
            Close
          </AnimatedButton>
        </div>
      </GlassCard>
    </motion.div>
  </div>
);

// AR View Modal
const ARViewModal: React.FC<{
  product: Product;
  onClose: () => void;
}> = ({ product, onClose }) => (
  <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
    <motion.div
      initial={{ scale: 0.9, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      exit={{ scale: 0.9, opacity: 0 }}
      transition={{ duration: 0.3 }}
      className="w-full max-w-4xl max-h-[90vh]"
    >
      <GlassCard className="p-8">
        <div className="text-center mb-6">
          <PremiumTypography variant="h2" className="mb-2">
            {product.name} - AR Try-On
          </PremiumTypography>
          <PremiumTypography variant="body" color="muted">
            Augmented Reality Experience (Coming Soon)
          </PremiumTypography>
        </div>
        
        <div className="aspect-video bg-oneshot-card-light rounded-lg flex items-center justify-center mb-6">
          <div className="text-center">
            <Camera className="w-16 h-16 text-oneshot-accent mx-auto mb-4" />
            <PremiumTypography variant="h6" color="muted">
              AR Camera Loading...
            </PremiumTypography>
            <PremiumTypography variant="body-sm" color="muted" className="mt-2">
              This feature will allow you to see how the product looks in your space
            </PremiumTypography>
          </div>
        </div>

        <div className="flex justify-center gap-4">
          <AnimatedButton variant="secondary" onClick={onClose}>
            Close
          </AnimatedButton>
        </div>
      </GlassCard>
    </motion.div>
  </div>
);

export default PremiumShop;
