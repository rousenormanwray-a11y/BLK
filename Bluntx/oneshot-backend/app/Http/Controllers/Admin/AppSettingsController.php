<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\AppSetting;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Validator;

class AppSettingsController extends Controller
{
    /**
     * Get all app settings
     */
    public function index(Request $request): JsonResponse
    {
        $query = AppSetting::with('updatedBy');

        // Filter by category
        if ($request->has('category')) {
            $query->byCategory($request->category);
        }

        // Filter by public status
        if ($request->has('public')) {
            $query->where('is_public', $request->boolean('public'));
        }

        // Filter by editable status
        if ($request->has('editable')) {
            $query->where('is_editable', $request->boolean('editable'));
        }

        $settings = $query->ordered()->get();

        return response()->json([
            'success' => true,
            'data' => $settings
        ]);
    }

    /**
     * Get setting by key
     */
    public function show(string $key): JsonResponse
    {
        $setting = AppSetting::where('setting_key', $key)->with('updatedBy')->first();

        if (!$setting) {
            return response()->json([
                'success' => false,
                'message' => 'Setting not found'
            ], 404);
        }

        return response()->json([
            'success' => true,
            'data' => $setting
        ]);
    }

    /**
     * Create new app setting
     */
    public function store(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'setting_key' => 'required|string|unique:app_settings,setting_key',
            'setting_name' => 'required|string|max:255',
            'description' => 'nullable|string',
            'setting_type' => 'required|string|in:boolean,string,number,json,color,file',
            'setting_value' => 'required|string',
            'default_value' => 'nullable|string',
            'options' => 'nullable|array',
            'category' => 'required|string|max:255',
            'is_public' => 'boolean',
            'is_editable' => 'boolean',
            'sort_order' => 'integer|min:0',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        $setting = AppSetting::create([
            ...$request->validated(),
            'updated_by' => $request->user()->id,
        ]);

        return response()->json([
            'success' => true,
            'message' => 'App setting created successfully',
            'data' => $setting->load('updatedBy')
        ], 201);
    }

    /**
     * Update app setting
     */
    public function update(Request $request, string $key): JsonResponse
    {
        $setting = AppSetting::where('setting_key', $key)->first();

        if (!$setting) {
            return response()->json([
                'success' => false,
                'message' => 'Setting not found'
            ], 404);
        }

        if (!$setting->is_editable) {
            return response()->json([
                'success' => false,
                'message' => 'This setting is not editable'
            ], 403);
        }

        $validator = Validator::make($request->all(), [
            'setting_name' => 'sometimes|string|max:255',
            'description' => 'nullable|string',
            'setting_value' => 'sometimes|string',
            'default_value' => 'nullable|string',
            'options' => 'nullable|array',
            'category' => 'sometimes|string|max:255',
            'is_public' => 'boolean',
            'is_editable' => 'boolean',
            'sort_order' => 'integer|min:0',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        $setting->update([
            ...$request->validated(),
            'updated_by' => $request->user()->id,
        ]);

        return response()->json([
            'success' => true,
            'message' => 'App setting updated successfully',
            'data' => $setting->load('updatedBy')
        ]);
    }

    /**
     * Update setting value with type conversion
     */
    public function updateValue(Request $request, string $key): JsonResponse
    {
        $setting = AppSetting::where('setting_key', $key)->first();

        if (!$setting) {
            return response()->json([
                'success' => false,
                'message' => 'Setting not found'
            ], 404);
        }

        if (!$setting->is_editable) {
            return response()->json([
                'success' => false,
                'message' => 'This setting is not editable'
            ], 403);
        }

        $validator = Validator::make($request->all(), [
            'value' => 'required',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        $setting->setProcessedValue($request->value);
        $setting->update(['updated_by' => $request->user()->id]);

        return response()->json([
            'success' => true,
            'message' => 'Setting value updated successfully',
            'data' => $setting->load('updatedBy')
        ]);
    }

    /**
     * Reset setting to default value
     */
    public function resetToDefault(Request $request, string $key): JsonResponse
    {
        $setting = AppSetting::where('setting_key', $key)->first();

        if (!$setting) {
            return response()->json([
                'success' => false,
                'message' => 'Setting not found'
            ], 404);
        }

        if (!$setting->is_editable) {
            return response()->json([
                'success' => false,
                'message' => 'This setting is not editable'
            ], 403);
        }

        $setting->update([
            'setting_value' => $setting->default_value ?? '',
            'updated_by' => $request->user()->id,
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Setting reset to default value successfully',
            'data' => $setting->load('updatedBy')
        ]);
    }

    /**
     * Delete app setting
     */
    public function destroy(string $key): JsonResponse
    {
        $setting = AppSetting::where('setting_key', $key)->first();

        if (!$setting) {
            return response()->json([
                'success' => false,
                'message' => 'Setting not found'
            ], 404);
        }

        $setting->delete();

        return response()->json([
            'success' => true,
            'message' => 'App setting deleted successfully'
        ]);
    }

    /**
     * Get public settings for frontend
     */
    public function getPublicSettings(Request $request): JsonResponse
    {
        $query = AppSetting::public();

        // Filter by category if provided
        if ($request->has('category')) {
            $query->byCategory($request->category);
        }

        $settings = $query->ordered()->get([
            'setting_key',
            'setting_name',
            'setting_type',
            'setting_value',
            'category'
        ]);

        // Process settings with type conversion
        $processedSettings = $settings->mapWithKeys(function ($setting) {
            return [
                $setting->setting_key => [
                    'name' => $setting->setting_name,
                    'type' => $setting->setting_type,
                    'value' => $setting->getProcessedValue(),
                    'category' => $setting->category,
                ]
            ];
        });

        return response()->json([
            'success' => true,
            'data' => $processedSettings
        ]);
    }

    /**
     * Get setting value by key for frontend
     */
    public function getSettingValue(string $key): JsonResponse
    {
        $setting = AppSetting::where('setting_key', $key)
            ->where('is_public', true)
            ->first();

        if (!$setting) {
            return response()->json([
                'success' => false,
                'message' => 'Setting not found or not public'
            ], 404);
        }

        return response()->json([
            'success' => true,
            'data' => [
                'key' => $setting->setting_key,
                'value' => $setting->getProcessedValue(),
                'type' => $setting->setting_type
            ]
        ]);
    }
}