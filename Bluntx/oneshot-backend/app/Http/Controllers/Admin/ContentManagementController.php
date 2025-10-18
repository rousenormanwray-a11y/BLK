<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\DynamicContent;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Validator;

class ContentManagementController extends Controller
{
    /**
     * Get all dynamic content
     */
    public function index(Request $request): JsonResponse
    {
        $query = DynamicContent::with('updatedBy');

        // Filter by section
        if ($request->has('section')) {
            $query->bySection($request->section);
        }

        // Filter by content type
        if ($request->has('type')) {
            $query->byType($request->type);
        }

        // Filter by active status
        if ($request->has('active')) {
            $query->where('is_active', $request->boolean('active'));
        }

        $content = $query->ordered()->get();

        return response()->json([
            'success' => true,
            'data' => $content
        ]);
    }

    /**
     * Get content by key
     */
    public function show(string $key): JsonResponse
    {
        $content = DynamicContent::where('content_key', $key)->with('updatedBy')->first();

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
    }

    /**
     * Create new dynamic content
     */
    public function store(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'content_key' => 'required|string|unique:dynamic_content,content_key',
            'content_type' => 'required|string|in:text,html,json,image_url,link',
            'section' => 'required|string|max:255',
            'title' => 'required|string|max:255',
            'content' => 'required|string',
            'description' => 'nullable|string',
            'is_active' => 'boolean',
            'metadata' => 'nullable|array',
            'sort_order' => 'integer|min:0',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        $content = DynamicContent::create([
            ...$request->validated(),
            'updated_by' => $request->user()->id,
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Dynamic content created successfully',
            'data' => $content->load('updatedBy')
        ], 201);
    }

    /**
     * Update dynamic content
     */
    public function update(Request $request, string $key): JsonResponse
    {
        $content = DynamicContent::where('content_key', $key)->first();

        if (!$content) {
            return response()->json([
                'success' => false,
                'message' => 'Content not found'
            ], 404);
        }

        $validator = Validator::make($request->all(), [
            'content_type' => 'sometimes|string|in:text,html,json,image_url,link',
            'section' => 'sometimes|string|max:255',
            'title' => 'sometimes|string|max:255',
            'content' => 'sometimes|string',
            'description' => 'nullable|string',
            'is_active' => 'boolean',
            'metadata' => 'nullable|array',
            'sort_order' => 'integer|min:0',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        $content->update([
            ...$request->validated(),
            'updated_by' => $request->user()->id,
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Dynamic content updated successfully',
            'data' => $content->load('updatedBy')
        ]);
    }

    /**
     * Toggle content active status
     */
    public function toggleActive(Request $request, string $key): JsonResponse
    {
        $content = DynamicContent::where('content_key', $key)->first();

        if (!$content) {
            return response()->json([
                'success' => false,
                'message' => 'Content not found'
            ], 404);
        }

        $content->update([
            'is_active' => !$content->is_active,
            'updated_by' => $request->user()->id,
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Content ' . ($content->is_active ? 'activated' : 'deactivated') . ' successfully',
            'data' => $content->load('updatedBy')
        ]);
    }

    /**
     * Delete dynamic content
     */
    public function destroy(string $key): JsonResponse
    {
        $content = DynamicContent::where('content_key', $key)->first();

        if (!$content) {
            return response()->json([
                'success' => false,
                'message' => 'Content not found'
            ], 404);
        }

        $content->delete();

        return response()->json([
            'success' => true,
            'message' => 'Dynamic content deleted successfully'
        ]);
    }

    /**
     * Get content for frontend (public API)
     */
    public function getPublicContent(Request $request): JsonResponse
    {
        $query = DynamicContent::active();

        // Filter by section if provided
        if ($request->has('section')) {
            $query->bySection($request->section);
        }

        // Filter by content type if provided
        if ($request->has('type')) {
            $query->byType($request->type);
        }

        $content = $query->ordered()->get([
            'content_key',
            'content_type',
            'section',
            'title',
            'content',
            'metadata',
            'sort_order'
        ]);

        // Process content based on type
        $processedContent = $content->map(function ($item) {
            return [
                'key' => $item->content_key,
                'type' => $item->content_type,
                'section' => $item->section,
                'title' => $item->title,
                'content' => $item->getProcessedContent(),
                'metadata' => $item->metadata,
                'sort_order' => $item->sort_order,
            ];
        });

        return response()->json([
            'success' => true,
            'data' => $processedContent
        ]);
    }

    /**
     * Get content by section for frontend
     */
    public function getContentBySection(string $section): JsonResponse
    {
        $content = DynamicContent::active()
            ->bySection($section)
            ->ordered()
            ->get([
                'content_key',
                'content_type',
                'title',
                'content',
                'metadata',
                'sort_order'
            ]);

        $processedContent = $content->map(function ($item) {
            return [
                'key' => $item->content_key,
                'type' => $item->content_type,
                'title' => $item->title,
                'content' => $item->getProcessedContent(),
                'metadata' => $item->metadata,
                'sort_order' => $item->sort_order,
            ];
        });

        return response()->json([
            'success' => true,
            'data' => $processedContent
        ]);
    }
}