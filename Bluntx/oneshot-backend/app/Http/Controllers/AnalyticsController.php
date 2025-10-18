<?php

namespace App\Http\Controllers;

use App\Models\AnalyticsEvent;
use Illuminate\Http\Request;

class AnalyticsController extends Controller
{
    public function trackEvent(Request $request)
    {
        $validated = $request->validate([
            'event_type' => 'required|string',
            'category' => 'required|string',
            'action' => 'required|string',
            'label' => 'nullable|string',
            'value' => 'nullable|numeric',
            'metadata' => 'nullable|array'
        ]);

        AnalyticsEvent::create([
            'user_id' => auth()->id(),
            'session_id' => session()->getId(),
            'event_type' => $validated['event_type'],
            'category' => $validated['category'],
            'action' => $validated['action'],
            'label' => $validated['label'] ?? null,
            'value' => $validated['value'] ?? null,
            'metadata' => $validated['metadata'] ?? [],
            'timestamp' => now(),
            'ip_address' => $request->ip(),
            'user_agent' => $request->userAgent()
        ]);

        return response()->json(['success' => true]);
    }

    public function getAnalytics(Request $request)
    {
        $events = AnalyticsEvent::where('user_id', auth()->id())
            ->orderBy('timestamp', 'desc')
            ->limit(100)
            ->get();

        return response()->json($events);
    }

    public function getPerformanceMetrics(Request $request)
    {
        $metrics = \App\Models\PerformanceMetric::where('user_id', auth()->id())
            ->orderBy('timestamp', 'desc')
            ->limit(50)
            ->get();

        return response()->json($metrics);
    }

    public function getUserEngagement(Request $request)
    {
        $userId = auth()->id();
        
        $engagement = [
            'total_events' => AnalyticsEvent::where('user_id', $userId)->count(),
            'events_today' => AnalyticsEvent::where('user_id', $userId)
                ->whereDate('timestamp', today())->count(),
            'events_this_week' => AnalyticsEvent::where('user_id', $userId)
                ->whereBetween('timestamp', [now()->startOfWeek(), now()->endOfWeek()])->count(),
            'most_used_category' => AnalyticsEvent::where('user_id', $userId)
                ->selectRaw('category, COUNT(*) as count')
                ->groupBy('category')
                ->orderBy('count', 'desc')
                ->first()
        ];

        return response()->json($engagement);
    }
}
