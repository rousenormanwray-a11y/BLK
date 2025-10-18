<?php

namespace App\Http\Controllers;

use App\Services\AdminSystemService;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;

class AppConfigController extends Controller
{
    protected $adminSystemService;

    public function __construct(AdminSystemService $adminSystemService)
    {
        $this->adminSystemService = $adminSystemService;
    }

    /**
     * Get complete app configuration for frontend
     */
    public function getAppConfig(Request $request): JsonResponse
    {
        try {
            $config = $this->adminSystemService->getAppConfig();
            
            return response()->json([
                'success' => true,
                'data' => $config
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to load app configuration',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Get features for specific user role
     */
    public function getFeatures(Request $request): JsonResponse
    {
        try {
            $role = $request->get('role', 'user');
            $features = $this->adminSystemService->getEnabledFeaturesForRole($role);
            
            return response()->json([
                'success' => true,
                'data' => $features
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to load features',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Check if specific feature is enabled
     */
    public function checkFeature(Request $request, string $featureKey): JsonResponse
    {
        try {
            $role = $request->get('role', 'user');
            $isEnabled = $this->adminSystemService->isFeatureEnabled($featureKey, $role);
            
            return response()->json([
                'success' => true,
                'data' => [
                    'feature' => $featureKey,
                    'enabled' => $isEnabled
                ]
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to check feature status',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Get dynamic content by section
     */
    public function getContentBySection(string $section): JsonResponse
    {
        try {
            $content = $this->adminSystemService->getContentBySection($section);
            
            return response()->json([
                'success' => true,
                'data' => $content
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to load content',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Get content by key
     */
    public function getContentByKey(string $key): JsonResponse
    {
        try {
            $content = $this->adminSystemService->getContentByKey($key);
            
            if (!$content) {
                return response()->json([
                    'success' => false,
                    'message' => 'Content not found'
                ], 404);
            }
            
            return response()->json([
                'success' => true,
                'data' => $content
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to load content',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Get app settings
     */
    public function getSettings(Request $request): JsonResponse
    {
        try {
            $category = $request->get('category');
            
            if ($category) {
                $settings = $this->adminSystemService->getSettingsByCategory($category);
            } else {
                $settings = $this->adminSystemService->getPublicSettings();
            }
            
            return response()->json([
                'success' => true,
                'data' => $settings
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to load settings',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Get setting value by key
     */
    public function getSettingValue(string $key): JsonResponse
    {
        try {
            $value = $this->adminSystemService->getSettingValue($key);
            
            return response()->json([
                'success' => true,
                'data' => [
                    'key' => $key,
                    'value' => $value
                ]
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to load setting value',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Get all dynamic content (for content management)
     */
    public function getAllContent(Request $request): JsonResponse
    {
        try {
            $content = $this->adminSystemService->getActiveContent();
            
            return response()->json([
                'success' => true,
                'data' => $content
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to load content',
                'error' => $e->getMessage()
            ], 500);
        }
    }
}
