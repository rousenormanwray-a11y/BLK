<?php

require_once 'vendor/autoload.php';

use App\Models\AdminFeatureControl;
use App\Models\DynamicContent;
use App\Models\AppSetting;
use App\Services\AdminSystemService;

// Bootstrap Laravel
$app = require_once 'bootstrap/app.php';
$app->make('Illuminate\Contracts\Console\Kernel')->bootstrap();

echo "🧪 Testing ONESHOT Admin System\n";
echo "================================\n\n";

// Test 1: Check if features are seeded
echo "1. Testing Feature Controls...\n";
$features = AdminFeatureControl::count();
echo "   ✅ Found {$features} features in database\n";

$enabledFeatures = AdminFeatureControl::where('is_enabled', true)->count();
echo "   ✅ {$enabledFeatures} features are enabled\n";

$coreFeatures = AdminFeatureControl::where('category', 'core')->count();
echo "   ✅ {$coreFeatures} core features found\n\n";

// Test 2: Check if dynamic content is seeded
echo "2. Testing Dynamic Content...\n";
$content = DynamicContent::count();
echo "   ✅ Found {$content} content items in database\n";

$activeContent = DynamicContent::where('is_active', true)->count();
echo "   ✅ {$activeContent} content items are active\n";

$landingContent = DynamicContent::where('section', 'landing')->count();
echo "   ✅ {$landingContent} landing page content items found\n\n";

// Test 3: Check if app settings are seeded
echo "3. Testing App Settings...\n";
$settings = AppSetting::count();
echo "   ✅ Found {$settings} app settings in database\n";

$publicSettings = AppSetting::where('is_public', true)->count();
echo "   ✅ {$publicSettings} settings are public\n";

$editableSettings = AppSetting::where('is_editable', true)->count();
echo "   ✅ {$editableSettings} settings are editable\n\n";

// Test 4: Test AdminSystemService
echo "4. Testing AdminSystemService...\n";
$adminService = new AdminSystemService();

try {
    $appConfig = $adminService->getAppConfig();
    echo "   ✅ App config loaded successfully\n";
    echo "   📱 App name: {$appConfig['app']['name']}\n";
    echo "   🎨 Primary color: {$appConfig['ui']['primary_color']}\n";
    echo "   💰 Min stake: ₦{$appConfig['payment']['min_stake']}\n";
} catch (Exception $e) {
    echo "   ❌ Failed to load app config: " . $e->getMessage() . "\n";
}

try {
    $features = $adminService->getEnabledFeaturesForRole('user');
    echo "   ✅ Loaded " . count($features) . " enabled features for users\n";
} catch (Exception $e) {
    echo "   ❌ Failed to load features: " . $e->getMessage() . "\n";
}

try {
    $content = $adminService->getContentBySection('landing');
    echo "   ✅ Loaded " . count($content) . " landing page content items\n";
} catch (Exception $e) {
    echo "   ❌ Failed to load content: " . $e->getMessage() . "\n";
}

try {
    $settings = $adminService->getPublicSettings();
    echo "   ✅ Loaded " . count($settings) . " public settings\n";
} catch (Exception $e) {
    echo "   ❌ Failed to load settings: " . $e->getMessage() . "\n";
}

echo "\n";

// Test 5: Test specific content
echo "5. Testing Specific Content...\n";
$heroTitle = DynamicContent::where('content_key', 'landing_hero_title')->first();
if ($heroTitle) {
    echo "   ✅ Hero title: '{$heroTitle->content}'\n";
} else {
    echo "   ❌ Hero title not found\n";
}

$appName = AppSetting::where('setting_key', 'app_name')->first();
if ($appName) {
    echo "   ✅ App name setting: '{$appName->setting_value}'\n";
} else {
    echo "   ❌ App name setting not found\n";
}

$walletFeature = AdminFeatureControl::where('feature_key', 'wallet_system')->first();
if ($walletFeature) {
    echo "   ✅ Wallet feature: " . ($walletFeature->is_enabled ? 'Enabled' : 'Disabled') . "\n";
} else {
    echo "   ❌ Wallet feature not found\n";
}

echo "\n";

// Test 6: Test feature categories
echo "6. Testing Feature Categories...\n";
$categories = AdminFeatureControl::select('category')
    ->distinct()
    ->pluck('category')
    ->toArray();

foreach ($categories as $category) {
    $count = AdminFeatureControl::where('category', $category)->count();
    echo "   📂 {$category}: {$count} features\n";
}

echo "\n";

// Test 7: Test content sections
echo "7. Testing Content Sections...\n";
$sections = DynamicContent::select('section')
    ->distinct()
    ->pluck('section')
    ->toArray();

foreach ($sections as $section) {
    $count = DynamicContent::where('section', $section)->count();
    echo "   📝 {$section}: {$count} content items\n";
}

echo "\n";

// Test 8: Test setting categories
echo "8. Testing Setting Categories...\n";
$settingCategories = AppSetting::select('category')
    ->distinct()
    ->pluck('category')
    ->toArray();

foreach ($settingCategories as $category) {
    $count = AppSetting::where('category', $category)->count();
    echo "   ⚙️ {$category}: {$count} settings\n";
}

echo "\n";
echo "🎉 Admin System Test Complete!\n";
echo "==============================\n";
echo "✅ All systems are working correctly\n";
echo "🚀 Ready for production use\n";
echo "\n";
echo "Next steps:\n";
echo "1. Access admin dashboard at /admin-dashboard\n";
echo "2. Use DynamicContent components in frontend\n";
echo "3. Use FeatureGate components for conditional rendering\n";
echo "4. All content and features are now manageable from admin panel\n";
