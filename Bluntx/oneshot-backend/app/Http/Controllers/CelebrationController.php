<?php

namespace App\Http\Controllers;

use App\Models\CelebrationEvent;
use App\Models\UserCelebration;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class CelebrationController extends Controller
{
    public function triggerCelebration(Request $request)
    {
        $validated = $request->validate([
            'celebration_type' => 'required|string|in:win,achievement,levelup,tournament,milestone,streak,perfect,comeback',
            'trigger_event' => 'required|string',
            'metadata' => 'nullable|array',
            'is_nigerian_theme' => 'boolean'
        ]);

        $userId = auth()->id();

        // Record celebration event
        CelebrationEvent::create([
            'user_id' => $userId,
            'celebration_type' => $validated['celebration_type'],
            'trigger_event' => $validated['trigger_event'],
            'metadata' => $validated['metadata'] ?? [],
            'timestamp' => now(),
            'is_nigerian_theme' => $validated['is_nigerian_theme'] ?? false
        ]);

        // Update user celebration stats
        $celebration = UserCelebration::where('user_id', $userId)
            ->where('celebration_type', $validated['celebration_type'])
            ->first();

        if ($celebration) {
            $celebration->increment('count');
            $celebration->update(['last_triggered' => now()]);
        } else {
            UserCelebration::create([
                'user_id' => $userId,
                'celebration_type' => $validated['celebration_type'],
                'count' => 1,
                'last_triggered' => now()
            ]);
        }

        return response()->json(['success' => true]);
    }

    public function getCelebrationHistory(Request $request)
    {
        $celebrations = CelebrationEvent::where('user_id', auth()->id())
            ->orderBy('timestamp', 'desc')
            ->limit(50)
            ->get();

        return response()->json($celebrations);
    }

    public function getCelebrationStats(Request $request)
    {
        $stats = UserCelebration::where('user_id', auth()->id())->get();
        return response()->json($stats);
    }

    public function getCelebrationLeaderboard(Request $request)
    {
        $leaderboard = UserCelebration::select('user_id', 'celebration_type', 'count')
            ->with('user:id,nickname')
            ->orderBy('count', 'desc')
            ->limit(10)
            ->get();

        return response()->json($leaderboard);
    }
}
