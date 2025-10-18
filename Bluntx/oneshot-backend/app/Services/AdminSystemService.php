<?php

namespace App\Services;

use App\Models\AdminFeatureControl;
use App\Models\DynamicContent;
use App\Models\AppSetting;
use Illuminate\Support\Facades\Cache;

class AdminSystemService
{
    /**
     * Get all enabled features for a specific user role
     */
    public function getEnabledFeaturesForRole(string $role = 'user'): array
    {
        return Cache::remember("enabled_features_{$role}", 300, function () use ($role) {
            return AdminFeatureControl::enabled()
                ->visible()
                ->get()
                ->filter(function ($feature) use ($role) {
                    return $feature->isAccessibleByRole($role);
                })
                ->map(function ($feature) {
                    return [
                        'key' => $feature->feature_key,
                        'name' => $feature->feature_name,
                        'settings' => $feature->settings ?? [],
                        'category' => $feature->category,
                        'icon' => $feature->icon,
                        'color' => $feature->color,
                    ];
                })
                ->toArray();
        });
    }

    /**
     * Check if a specific feature is enabled for a role
     */
    public function isFeatureEnabled(string $featureKey, string $role = 'user'): bool
    {
        $features = $this->getEnabledFeaturesForRole($role);
        
        foreach ($features as $feature) {
            if ($feature['key'] === $featureKey) {
                return true;
            }
        }
        
        return false;
    }

    /**
     * Get feature setting value
     */
    public function getFeatureSetting(string $featureKey, string $settingKey, $default = null)
    {
        $feature = AdminFeatureControl::where('feature_key', $featureKey)->first();
        
        if (!$feature || !$feature->is_enabled) {
            return $default;
        }
        
        return $feature->getSetting($settingKey, $default);
    }

    /**
     * Get all active dynamic content
     */
    public function getActiveContent(): array
    {
        return Cache::remember('active_content', 300, function () {
            return DynamicContent::active()
                ->ordered()
                ->get()
                ->map(function ($content) {
                    return [
                        'key' => $content->content_key,
                        'type' => $content->content_type,
                        'section' => $content->section,
                        'title' => $content->title,
                        'content' => $content->getProcessedContent(),
                        'metadata' => $content->metadata ?? [],
                        'sort_order' => $content->sort_order,
                    ];
                })
                ->toArray();
        });
    }

    /**
     * Get content by section
     */
    public function getContentBySection(string $section): array
    {
        $allContent = $this->getActiveContent();
        
        return array_filter($allContent, function ($content) use ($section) {
            return $content['section'] === $section;
        });
    }

    /**
     * Get content by key
     */
    public function getContentByKey(string $key)
    {
        $allContent = $this->getActiveContent();
        
        foreach ($allContent as $content) {
            if ($content['key'] === $key) {
                return $content;
            }
        }
        
        return null;
    }

    /**
     * Get content value by key (just the content, not the full object)
     */
    public function getContentValue(string $key, $default = null)
    {
        $content = $this->getContentByKey($key);
        
        return $content ? $content['content'] : $default;
    }

    /**
     * Get all public app settings
     */
    public function getPublicSettings(): array
    {
        return Cache::remember('public_settings', 300, function () {
            return AppSetting::public()
                ->ordered()
                ->get()
                ->mapWithKeys(function ($setting) {
                    return [
                        $setting->setting_key => [
                            'name' => $setting->setting_name,
                            'type' => $setting->setting_type,
                            'value' => $setting->getProcessedValue(),
                            'category' => $setting->category,
                        ]
                    ];
                })
                ->toArray();
        });
    }

    /**
     * Get setting value by key
     */
    public function getSettingValue(string $key, $default = null)
    {
        $settings = $this->getPublicSettings();
        
        return $settings[$key]['value'] ?? $default;
    }

    /**
     * Get settings by category
     */
    public function getSettingsByCategory(string $category): array
    {
        $allSettings = $this->getPublicSettings();
        
        return array_filter($allSettings, function ($setting) use ($category) {
            return $setting['category'] === $category;
        });
    }

    /**
     * Get app configuration for frontend
     */
    public function getAppConfig(): array
    {
        return Cache::remember('app_config', 300, function () {
            $settings = $this->getPublicSettings();
            $features = $this->getEnabledFeaturesForRole('user');
            
            return [
                'app' => [
                    'name' => $settings['app_name']['value'] ?? 'ONESHOT',
                    'slogan' => $settings['app_slogan']['value'] ?? 'One Shot. One King.',
                    'version' => $settings['app_version']['value'] ?? '1.0.0',
                    'maintenance_mode' => $settings['maintenance_mode']['value'] ?? false,
                ],
                'features' => $features,
                'ui' => [
                    'primary_color' => $settings['theme_color_primary']['value'] ?? '#00FF66',
                    'secondary_color' => $settings['theme_color_secondary']['value'] ?? '#FFB86B',
                    'danger_color' => $settings['theme_color_danger']['value'] ?? '#FF3B3B',
                    'default_language' => $settings['default_language']['value'] ?? 'en',
                ],
                'payment' => [
                    'min_stake' => $settings['min_stake_amount']['value'] ?? 100,
                    'max_stake' => $settings['max_stake_amount']['value'] ?? 50000,
                ],
                'notifications' => [
                    'push_enabled' => $settings['push_notifications_enabled']['value'] ?? true,
                    'sms_enabled' => $settings['sms_notifications_enabled']['value'] ?? true,
                    'email_enabled' => $settings['email_notifications_enabled']['value'] ?? true,
                ],
            ];
        });
    }

    /**
     * Clear all caches
     */
    public function clearCache(): void
    {
        Cache::forget('enabled_features_user');
        Cache::forget('enabled_features_admin');
        Cache::forget('enabled_features_attendant');
        Cache::forget('enabled_features_agent');
        Cache::forget('active_content');
        Cache::forget('public_settings');
        Cache::forget('app_config');
    }

    /**
     * Get feature status for admin dashboard
     */
    public function getFeatureStatus(): array
    {
        $features = AdminFeatureControl::with('updatedBy')->ordered()->get();
        
        return [
            'total' => $features->count(),
            'enabled' => $features->where('is_enabled', true)->count(),
            'disabled' => $features->where('is_enabled', false)->count(),
            'visible' => $features->where('is_visible', true)->count(),
            'hidden' => $features->where('is_visible', false)->count(),
            'by_category' => $features->groupBy('category')->map(function ($categoryFeatures) {
                return [
                    'total' => $categoryFeatures->count(),
                    'enabled' => $categoryFeatures->where('is_enabled', true)->count(),
                    'disabled' => $categoryFeatures->where('is_enabled', false)->count(),
                ];
            }),
        ];
    }

    /**
     * Get content status for admin dashboard
     */
    public function getContentStatus(): array
    {
        $content = DynamicContent::with('updatedBy')->ordered()->get();
        
        return [
            'total' => $content->count(),
            'active' => $content->where('is_active', true)->count(),
            'inactive' => $content->where('is_active', false)->count(),
            'by_section' => $content->groupBy('section')->map(function ($sectionContent) {
                return [
                    'total' => $sectionContent->count(),
                    'active' => $sectionContent->where('is_active', true)->count(),
                    'inactive' => $sectionContent->where('is_active', false)->count(),
                ];
            }),
            'by_type' => $content->groupBy('content_type')->map(function ($typeContent) {
                return [
                    'total' => $typeContent->count(),
                    'active' => $typeContent->where('is_active', true)->count(),
                    'inactive' => $typeContent->where('is_active', false)->count(),
                ];
            }),
        ];
    }

    /**
     * Get settings status for admin dashboard
     */
    public function getSettingsStatus(): array
    {
        $settings = AppSetting::with('updatedBy')->ordered()->get();
        
        return [
            'total' => $settings->count(),
            'public' => $settings->where('is_public', true)->count(),
            'private' => $settings->where('is_public', false)->count(),
            'editable' => $settings->where('is_editable', true)->count(),
            'readonly' => $settings->where('is_editable', false)->count(),
            'by_category' => $settings->groupBy('category')->map(function ($categorySettings) {
                return [
                    'total' => $categorySettings->count(),
                    'public' => $categorySettings->where('is_public', true)->count(),
                    'private' => $categorySettings->where('is_public', false)->count(),
                ];
            }),
        ];
    }
}
