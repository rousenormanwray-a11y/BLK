<?php

namespace Database\Seeders;

use App\Models\ProductCategory;
use App\Models\Product;
use Illuminate\Database\Seeder;

class ShopSeeder extends Seeder
{
    public function run(): void
    {
        // Create product categories
        $categories = [
            [
                'name' => 'Pool Cues',
                'slug' => 'pool-cues',
                'description' => 'Professional pool cues for all skill levels',
                'icon' => '🎱',
                'sort_order' => 1,
            ],
            [
                'name' => 'Accessories',
                'slug' => 'accessories',
                'description' => 'Essential pool accessories and equipment',
                'icon' => '🎯',
                'sort_order' => 2,
            ],
            [
                'name' => 'Apparel',
                'slug' => 'apparel',
                'description' => 'ONESHOT branded clothing and gear',
                'icon' => '👕',
                'sort_order' => 3,
            ],
            [
                'name' => 'Digital Products',
                'slug' => 'digital-products',
                'description' => 'Digital downloads and virtual items',
                'icon' => '💎',
                'sort_order' => 4,
            ],
        ];

        foreach ($categories as $categoryData) {
            $category = ProductCategory::create($categoryData);

            // Create subcategories for Pool Cues
            if ($category->slug === 'pool-cues') {
                $subcategories = [
                    [
                        'name' => 'Beginner Cues',
                        'slug' => 'beginner-cues',
                        'description' => 'Perfect for new players',
                        'parent_id' => $category->id,
                        'sort_order' => 1,
                    ],
                    [
                        'name' => 'Professional Cues',
                        'slug' => 'professional-cues',
                        'description' => 'High-end cues for serious players',
                        'parent_id' => $category->id,
                        'sort_order' => 2,
                    ],
                    [
                        'name' => 'Custom Cues',
                        'slug' => 'custom-cues',
                        'description' => 'Handcrafted custom pool cues',
                        'parent_id' => $category->id,
                        'sort_order' => 3,
                    ],
                ];

                foreach ($subcategories as $subcategoryData) {
                    ProductCategory::create($subcategoryData);
                }
            }
        }

        // Create sample products
        $products = [
            // Pool Cues
            [
                'name' => 'ONESHOT Pro Cue - Classic',
                'description' => 'Professional-grade pool cue with maple shaft and leather tip. Perfect for competitive play.',
                'short_description' => 'Professional pool cue for serious players',
                'sku' => 'OS-PC-001',
                'category_id' => ProductCategory::where('slug', 'professional-cues')->first()->id,
                'brand' => 'ONESHOT',
                'price' => 45000.00,
                'sale_price' => 40000.00,
                'cost_price' => 25000.00,
                'stock_quantity' => 50,
                'min_stock_level' => 5,
                'weight' => 0.6,
                'dimensions' => ['length' => 58, 'width' => 1.2, 'height' => 1.2],
                'images' => ['/images/products/cue-classic-1.jpg', '/images/products/cue-classic-2.jpg'],
                'features' => [
                    'Maple shaft construction',
                    'Leather tip',
                    'Professional weight balance',
                    'Lifetime warranty',
                ],
                'specifications' => [
                    'Material' => 'Maple Wood',
                    'Tip' => 'Leather',
                    'Weight' => '19oz',
                    'Length' => '58 inches',
                ],
                'is_active' => true,
                'is_featured' => true,
                'is_digital' => false,
                'requires_shipping' => true,
                'tax_rate' => 7.5,
                'tags' => ['professional', 'maple', 'leather-tip'],
            ],
            [
                'name' => 'ONESHOT Beginner Cue',
                'description' => 'Perfect starter cue for new players. Durable construction with excellent value.',
                'short_description' => 'Great starter cue for new players',
                'sku' => 'OS-BC-001',
                'category_id' => ProductCategory::where('slug', 'beginner-cues')->first()->id,
                'brand' => 'ONESHOT',
                'price' => 15000.00,
                'cost_price' => 8000.00,
                'stock_quantity' => 100,
                'min_stock_level' => 10,
                'weight' => 0.5,
                'dimensions' => ['length' => 57, 'width' => 1.1, 'height' => 1.1],
                'images' => ['/images/products/cue-beginner-1.jpg'],
                'features' => [
                    'Durable construction',
                    'Comfortable grip',
                    'Perfect for beginners',
                    '1-year warranty',
                ],
                'specifications' => [
                    'Material' => 'Hardwood',
                    'Tip' => 'Synthetic',
                    'Weight' => '18oz',
                    'Length' => '57 inches',
                ],
                'is_active' => true,
                'is_featured' => false,
                'is_digital' => false,
                'requires_shipping' => true,
                'tax_rate' => 7.5,
                'tags' => ['beginner', 'durable', 'value'],
            ],
            [
                'name' => 'ONESHOT Custom Cue - King Edition',
                'description' => 'Handcrafted custom cue with premium materials and unique design. Limited edition.',
                'short_description' => 'Limited edition custom cue',
                'sku' => 'OS-CC-KING',
                'category_id' => ProductCategory::where('slug', 'custom-cues')->first()->id,
                'brand' => 'ONESHOT',
                'price' => 150000.00,
                'cost_price' => 80000.00,
                'stock_quantity' => 5,
                'min_stock_level' => 1,
                'weight' => 0.7,
                'dimensions' => ['length' => 59, 'width' => 1.3, 'height' => 1.3],
                'images' => ['/images/products/cue-king-1.jpg', '/images/products/cue-king-2.jpg', '/images/products/cue-king-3.jpg'],
                'features' => [
                    'Handcrafted construction',
                    'Premium materials',
                    'Unique design',
                    'Limited edition',
                    'Certificate of authenticity',
                ],
                'specifications' => [
                    'Material' => 'Exotic Wood + Inlays',
                    'Tip' => 'Premium Leather',
                    'Weight' => '20oz',
                    'Length' => '59 inches',
                ],
                'is_active' => true,
                'is_featured' => true,
                'is_digital' => false,
                'requires_shipping' => true,
                'tax_rate' => 7.5,
                'tags' => ['custom', 'limited', 'premium', 'handcrafted'],
            ],

            // Accessories
            [
                'name' => 'ONESHOT Chalk Set',
                'description' => 'Premium chalk set for better cue ball control and accuracy.',
                'short_description' => 'Premium chalk for better control',
                'sku' => 'OS-CHALK-001',
                'category_id' => ProductCategory::where('slug', 'accessories')->first()->id,
                'brand' => 'ONESHOT',
                'price' => 2500.00,
                'cost_price' => 1200.00,
                'stock_quantity' => 200,
                'min_stock_level' => 20,
                'weight' => 0.1,
                'dimensions' => ['length' => 2, 'width' => 2, 'height' => 1],
                'images' => ['/images/products/chalk-1.jpg'],
                'features' => [
                    'Premium quality chalk',
                    'Better grip on cue ball',
                    'Long-lasting',
                    'Comes in set of 12',
                ],
                'specifications' => [
                    'Quantity' => '12 pieces',
                    'Color' => 'Blue',
                    'Size' => '2cm x 2cm',
                ],
                'is_active' => true,
                'is_featured' => false,
                'is_digital' => false,
                'requires_shipping' => true,
                'tax_rate' => 7.5,
                'tags' => ['chalk', 'accessories', 'control'],
            ],
            [
                'name' => 'ONESHOT Glove',
                'description' => 'Professional pool glove for smooth cue movement and better control.',
                'short_description' => 'Professional pool glove',
                'sku' => 'OS-GLOVE-001',
                'category_id' => ProductCategory::where('slug', 'accessories')->first()->id,
                'brand' => 'ONESHOT',
                'price' => 5000.00,
                'cost_price' => 2500.00,
                'stock_quantity' => 150,
                'min_stock_level' => 15,
                'weight' => 0.05,
                'dimensions' => ['length' => 25, 'width' => 15, 'height' => 2],
                'images' => ['/images/products/glove-1.jpg'],
                'features' => [
                    'Smooth cue movement',
                    'Better control',
                    'Comfortable fit',
                    'Machine washable',
                ],
                'specifications' => [
                    'Material' => 'Synthetic Leather',
                    'Sizes' => 'S, M, L, XL',
                    'Color' => 'Black',
                ],
                'is_active' => true,
                'is_featured' => false,
                'is_digital' => false,
                'requires_shipping' => true,
                'tax_rate' => 7.5,
                'tags' => ['glove', 'control', 'professional'],
            ],

            // Apparel
            [
                'name' => 'ONESHOT King T-Shirt',
                'description' => 'Premium cotton t-shirt with ONESHOT King design. Show your loyalty to the game.',
                'short_description' => 'Premium ONESHOT branded t-shirt',
                'sku' => 'OS-TS-KING',
                'category_id' => ProductCategory::where('slug', 'apparel')->first()->id,
                'brand' => 'ONESHOT',
                'price' => 8000.00,
                'cost_price' => 4000.00,
                'stock_quantity' => 300,
                'min_stock_level' => 30,
                'weight' => 0.2,
                'dimensions' => ['length' => 70, 'width' => 50, 'height' => 1],
                'images' => ['/images/products/tshirt-king-1.jpg', '/images/products/tshirt-king-2.jpg'],
                'features' => [
                    '100% premium cotton',
                    'Screen-printed design',
                    'Comfortable fit',
                    'Machine washable',
                ],
                'specifications' => [
                    'Material' => '100% Cotton',
                    'Sizes' => 'S, M, L, XL, XXL',
                    'Color' => 'Black',
                    'Care' => 'Machine wash cold',
                ],
                'is_active' => true,
                'is_featured' => true,
                'is_digital' => false,
                'requires_shipping' => true,
                'tax_rate' => 7.5,
                'tags' => ['t-shirt', 'cotton', 'branded', 'king'],
            ],
            [
                'name' => 'ONESHOT Hoodie',
                'description' => 'Comfortable hoodie with ONESHOT logo. Perfect for casual wear and practice sessions.',
                'short_description' => 'Comfortable ONESHOT hoodie',
                'sku' => 'OS-HOODIE-001',
                'category_id' => ProductCategory::where('slug', 'apparel')->first()->id,
                'brand' => 'ONESHOT',
                'price' => 15000.00,
                'cost_price' => 8000.00,
                'stock_quantity' => 100,
                'min_stock_level' => 10,
                'weight' => 0.6,
                'dimensions' => ['length' => 75, 'width' => 60, 'height' => 2],
                'images' => ['/images/products/hoodie-1.jpg'],
                'features' => [
                    'Fleece lining',
                    'Kangaroo pocket',
                    'Drawstring hood',
                    'Comfortable fit',
                ],
                'specifications' => [
                    'Material' => 'Cotton/Polyester Blend',
                    'Sizes' => 'S, M, L, XL, XXL',
                    'Color' => 'Navy Blue',
                    'Care' => 'Machine wash cold',
                ],
                'is_active' => true,
                'is_featured' => false,
                'is_digital' => false,
                'requires_shipping' => true,
                'tax_rate' => 7.5,
                'tags' => ['hoodie', 'comfortable', 'casual'],
            ],

            // Digital Products
            [
                'name' => 'ONESHOT Pro Training Course',
                'description' => 'Comprehensive online training course with video lessons, drills, and expert tips.',
                'short_description' => 'Online training course for pool mastery',
                'sku' => 'OS-DIGITAL-COURSE',
                'category_id' => ProductCategory::where('slug', 'digital-products')->first()->id,
                'brand' => 'ONESHOT',
                'price' => 25000.00,
                'cost_price' => 0.00,
                'stock_quantity' => 999,
                'min_stock_level' => 0,
                'weight' => 0.0,
                'dimensions' => null,
                'images' => ['/images/products/course-1.jpg'],
                'features' => [
                    '50+ video lessons',
                    'Expert instruction',
                    'Practice drills',
                    'Lifetime access',
                    'Mobile app access',
                ],
                'specifications' => [
                    'Format' => 'Digital Video',
                    'Duration' => '20+ hours',
                    'Access' => 'Lifetime',
                    'Devices' => 'All devices',
                ],
                'is_active' => true,
                'is_featured' => true,
                'is_digital' => true,
                'requires_shipping' => false,
                'tax_rate' => 0.0,
                'tags' => ['digital', 'course', 'training', 'video'],
            ],
            [
                'name' => 'ONESHOT Premium Avatar Pack',
                'description' => 'Exclusive avatar pack with premium designs and animations for your profile.',
                'short_description' => 'Premium avatar pack for profiles',
                'sku' => 'OS-DIGITAL-AVATAR',
                'category_id' => ProductCategory::where('slug', 'digital-products')->first()->id,
                'brand' => 'ONESHOT',
                'price' => 5000.00,
                'cost_price' => 0.00,
                'stock_quantity' => 999,
                'min_stock_level' => 0,
                'weight' => 0.0,
                'dimensions' => null,
                'images' => ['/images/products/avatar-pack-1.jpg'],
                'features' => [
                    '10 exclusive avatars',
                    'Premium designs',
                    'Animated effects',
                    'Instant access',
                ],
                'specifications' => [
                    'Format' => 'Digital Images',
                    'Quantity' => '10 avatars',
                    'Access' => 'Instant',
                    'Devices' => 'All devices',
                ],
                'is_active' => true,
                'is_featured' => false,
                'is_digital' => true,
                'requires_shipping' => false,
                'tax_rate' => 0.0,
                'tags' => ['digital', 'avatar', 'premium', 'profile'],
            ],
        ];

        foreach ($products as $productData) {
            Product::create($productData);
        }
    }
}
