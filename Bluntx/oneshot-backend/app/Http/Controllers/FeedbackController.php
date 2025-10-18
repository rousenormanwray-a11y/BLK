<?php

namespace App\Http\Controllers;

use App\Models\UserFeedback;
use App\Models\FeedbackCategory;
use Illuminate\Http\Request;

class FeedbackController extends Controller
{
    public function submitFeedback(Request $request)
    {
        $validated = $request->validate([
            'category_id' => 'required|exists:feedback_categories,id',
            'feedback_type' => 'required|string|in:bug,feature,improvement,general',
            'title' => 'required|string|max:255',
            'description' => 'required|string',
            'rating' => 'nullable|integer|min:1|max:5',
            'priority' => 'nullable|string|in:low,medium,high,urgent',
            'metadata' => 'nullable|array',
            'is_anonymous' => 'boolean'
        ]);

        $feedback = UserFeedback::create([
            'user_id' => auth()->id(),
            'category_id' => $validated['category_id'],
            'feedback_type' => $validated['feedback_type'],
            'title' => $validated['title'],
            'description' => $validated['description'],
            'rating' => $validated['rating'] ?? null,
            'priority' => $validated['priority'] ?? 'medium',
            'metadata' => $validated['metadata'] ?? [],
            'is_anonymous' => $validated['is_anonymous'] ?? false,
            'status' => 'pending'
        ]);

        return response()->json([
            'success' => true,
            'feedback' => $feedback->load('category')
        ]);
    }

    public function getFeedbackCategories()
    {
        $categories = FeedbackCategory::where('is_active', true)->get();
        return response()->json($categories);
    }

    public function getCategories()
    {
        $categories = FeedbackCategory::where('is_active', true)->get();
        return response()->json([
            'success' => true,
            'data' => $categories
        ]);
    }

    public function getUserFeedback(Request $request)
    {
        $feedback = UserFeedback::where('user_id', auth()->id())
            ->with('category')
            ->orderBy('created_at', 'desc')
            ->paginate(20);

        return response()->json($feedback);
    }

    public function getFeedbackStats(Request $request)
    {
        $userId = auth()->id();
        
        $stats = [
            'total_feedback' => UserFeedback::where('user_id', $userId)->count(),
            'pending_feedback' => UserFeedback::where('user_id', $userId)
                ->where('status', 'pending')->count(),
            'resolved_feedback' => UserFeedback::where('user_id', $userId)
                ->where('status', 'resolved')->count(),
            'average_rating' => UserFeedback::where('user_id', $userId)
                ->whereNotNull('rating')
                ->avg('rating'),
            'feedback_by_type' => UserFeedback::where('user_id', $userId)
                ->selectRaw('feedback_type, COUNT(*) as count')
                ->groupBy('feedback_type')
                ->get()
        ];

        return response()->json($stats);
    }

    public function updateFeedbackStatus(Request $request, $id)
    {
        $validated = $request->validate([
            'status' => 'required|string|in:pending,in_progress,resolved,closed'
        ]);

        $feedback = UserFeedback::where('user_id', auth()->id())
            ->where('id', $id)
            ->firstOrFail();

        $feedback->update(['status' => $validated['status']]);

        return response()->json([
            'success' => true,
            'feedback' => $feedback
        ]);
    }
}
