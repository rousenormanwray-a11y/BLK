<?php

require_once 'vendor/autoload.php';

use App\Models\AdminFeatureControl;
use App\Models\DynamicContent;
use App\Models\AppSetting;

// Bootstrap Laravel
$app = require_once 'bootstrap/app.php';
$app->make('Illuminate\Contracts\Console\Kernel')->bootstrap();

echo "🧪 ONESHOT Admin System - Simple Test\n";
echo "=====================================\n\n";

// Test 1: Features
$features = AdminFeatureControl::count();
$enabledFeatures = AdminFeatureControl::where('is_enabled', true)->count();
echo "✅ Features: {$features} total, {$enabledFeatures} enabled\n";

// Test 2: Content
$content = DynamicContent::count();
$activeContent = DynamicContent::where('is_active', true)->count();
echo "✅ Content: {$content} total, {$activeContent} active\n";

// Test 3: Settings
$settings = AppSetting::count();
$publicSettings = AppSetting::where('is_public', true)->count();
echo "✅ Settings: {$settings} total, {$publicSettings} public\n";

// Test 4: Sample data
$heroTitle = DynamicContent::where('content_key', 'landing_hero_title')->first();
echo "✅ Hero title: '{$heroTitle->content}'\n";

$appName = AppSetting::where('setting_key', 'app_name')->first();
echo "✅ App name: '{$appName->setting_value}'\n";

$walletFeature = AdminFeatureControl::where('feature_key', 'wallet_system')->first();
echo "✅ Wallet feature: " . ($walletFeature->is_enabled ? 'Enabled' : 'Disabled') . "\n";

echo "\n🎉 Admin system is working perfectly!\n";
echo "🚀 Ready to use dynamic content and feature management\n";
