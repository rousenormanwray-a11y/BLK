<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\AdminFeatureControl;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Validator;

class FeatureManagementController extends Controller
{
    /**
     * Get all features with admin controls
     */
    public function index(Request $request): JsonResponse
    {
        $query = AdminFeatureControl::with('updatedBy');

        // Filter by category
        if ($request->has('category')) {
            $query->byCategory($request->category);
        }

        // Filter by enabled status
        if ($request->has('enabled')) {
            $query->where('is_enabled', $request->boolean('enabled'));
        }

        $features = $query->ordered()->get();

        return response()->json([
            'success' => true,
            'data' => $features
        ]);
    }

    /**
     * Get feature by key
     */
    public function show(string $key): JsonResponse
    {
        $feature = AdminFeatureControl::where('feature_key', $key)->with('updatedBy')->first();

        if (!$feature) {
            return response()->json([
                'success' => false,
                'message' => 'Feature not found'
            ], 404);
        }

        return response()->json([
            'success' => true,
            'data' => $feature
        ]);
    }

    /**
     * Create new feature control
     */
    public function store(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'feature_key' => 'required|string|unique:admin_feature_controls,feature_key',
            'feature_name' => 'required|string|max:255',
            'description' => 'nullable|string',
            'is_enabled' => 'boolean',
            'is_visible' => 'boolean',
            'permissions' => 'nullable|array',
            'settings' => 'nullable|array',
            'category' => 'required|string|max:255',
            'sort_order' => 'integer|min:0',
            'icon' => 'nullable|string|max:255',
            'color' => 'nullable|string|max:7',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        $feature = AdminFeatureControl::create([
            ...$request->validated(),
            'updated_by' => $request->user()->id,
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Feature control created successfully',
            'data' => $feature->load('updatedBy')
        ], 201);
    }

    /**
     * Update feature control
     */
    public function update(Request $request, string $key): JsonResponse
    {
        $feature = AdminFeatureControl::where('feature_key', $key)->first();

        if (!$feature) {
            return response()->json([
                'success' => false,
                'message' => 'Feature not found'
            ], 404);
        }

        $validator = Validator::make($request->all(), [
            'feature_name' => 'sometimes|string|max:255',
            'description' => 'nullable|string',
            'is_enabled' => 'boolean',
            'is_visible' => 'boolean',
            'permissions' => 'nullable|array',
            'settings' => 'nullable|array',
            'category' => 'sometimes|string|max:255',
            'sort_order' => 'integer|min:0',
            'icon' => 'nullable|string|max:255',
            'color' => 'nullable|string|max:7',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        $feature->update([
            ...$request->validated(),
            'updated_by' => $request->user()->id,
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Feature control updated successfully',
            'data' => $feature->load('updatedBy')
        ]);
    }

    /**
     * Toggle feature enabled status
     */
    public function toggleEnabled(Request $request, string $key): JsonResponse
    {
        $feature = AdminFeatureControl::where('feature_key', $key)->first();

        if (!$feature) {
            return response()->json([
                'success' => false,
                'message' => 'Feature not found'
            ], 404);
        }

        $feature->update([
            'is_enabled' => !$feature->is_enabled,
            'updated_by' => $request->user()->id,
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Feature ' . ($feature->is_enabled ? 'enabled' : 'disabled') . ' successfully',
            'data' => $feature->load('updatedBy')
        ]);
    }

    /**
     * Toggle feature visibility
     */
    public function toggleVisibility(Request $request, string $key): JsonResponse
    {
        $feature = AdminFeatureControl::where('feature_key', $key)->first();

        if (!$feature) {
            return response()->json([
                'success' => false,
                'message' => 'Feature not found'
            ], 404);
        }

        $feature->update([
            'is_visible' => !$feature->is_visible,
            'updated_by' => $request->user()->id,
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Feature ' . ($feature->is_visible ? 'shown' : 'hidden') . ' successfully',
            'data' => $feature->load('updatedBy')
        ]);
    }

    /**
     * Update feature settings
     */
    public function updateSettings(Request $request, string $key): JsonResponse
    {
        $feature = AdminFeatureControl::where('feature_key', $key)->first();

        if (!$feature) {
            return response()->json([
                'success' => false,
                'message' => 'Feature not found'
            ], 404);
        }

        $validator = Validator::make($request->all(), [
            'settings' => 'required|array',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        $feature->update([
            'settings' => $request->settings,
            'updated_by' => $request->user()->id,
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Feature settings updated successfully',
            'data' => $feature->load('updatedBy')
        ]);
    }

    /**
     * Delete feature control
     */
    public function destroy(string $key): JsonResponse
    {
        $feature = AdminFeatureControl::where('feature_key', $key)->first();

        if (!$feature) {
            return response()->json([
                'success' => false,
                'message' => 'Feature not found'
            ], 404);
        }

        $feature->delete();

        return response()->json([
            'success' => true,
            'message' => 'Feature control deleted successfully'
        ]);
    }

    /**
     * Get features for frontend (public API)
     */
    public function getPublicFeatures(Request $request): JsonResponse
    {
        $features = AdminFeatureControl::enabled()
            ->visible()
            ->ordered()
            ->get(['feature_key', 'feature_name', 'permissions', 'settings', 'category', 'icon', 'color']);

        return response()->json([
            'success' => true,
            'data' => $features
        ]);
    }
}