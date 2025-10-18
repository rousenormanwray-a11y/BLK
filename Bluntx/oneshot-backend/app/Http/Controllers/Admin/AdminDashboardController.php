<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\AdminFeatureControl;
use App\Models\DynamicContent;
use App\Models\AppSetting;
use App\Models\User;
use App\Models\Booking;
use App\Models\Challenge;
use App\Models\Crew;
use App\Models\Tournament;
use App\Models\Transaction;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;

class AdminDashboardController extends Controller
{
    /**
     * Get comprehensive admin dashboard data
     */
    public function index(Request $request): JsonResponse
    {
        $user = $request->user();
        
        if (!$user->is_admin) {
            return response()->json([
                'success' => false,
                'message' => 'Unauthorized access'
            ], 403);
        }

        // Get system statistics
        $stats = $this->getSystemStats();
        
        // Get recent activity
        $recentActivity = $this->getRecentActivity();
        
        // Get feature status overview
        $featureStatus = $this->getFeatureStatus();
        
        // Get content status overview
        $contentStatus = $this->getContentStatus();
        
        // Get settings overview
        $settingsOverview = $this->getSettingsOverview();

        return response()->json([
            'success' => true,
            'data' => [
                'stats' => $stats,
                'recent_activity' => $recentActivity,
                'feature_status' => $featureStatus,
                'content_status' => $contentStatus,
                'settings_overview' => $settingsOverview,
                'admin_info' => [
                    'name' => $user->nickname,
                    'email' => $user->email,
                    'last_login' => $user->updated_at,
                ]
            ]
        ]);
    }

    /**
     * Get system statistics
     */
    private function getSystemStats(): array
    {
        return [
            'users' => [
                'total' => User::count(),
                'active_today' => User::whereDate('updated_at', today())->count(),
                'new_this_week' => User::where('created_at', '>=', now()->subWeek())->count(),
                'verified' => User::where('is_verified', true)->count(),
            ],
            'bookings' => [
                'total' => Booking::count(),
                'today' => Booking::whereDate('created_at', today())->count(),
                'this_week' => Booking::where('created_at', '>=', now()->subWeek())->count(),
                'pending' => Booking::where('status', 'pending')->count(),
            ],
            'challenges' => [
                'total' => Challenge::count(),
                'active' => Challenge::where('status', 'in_progress')->count(),
                'completed' => Challenge::where('status', 'completed')->count(),
                'pending' => Challenge::where('status', 'pending')->count(),
            ],
            'crews' => [
                'total' => Crew::count(),
                'active' => Crew::where('is_active', true)->count(),
                'new_this_week' => Crew::where('created_at', '>=', now()->subWeek())->count(),
            ],
            'tournaments' => [
                'total' => Tournament::count(),
                'upcoming' => Tournament::where('status', 'upcoming')->count(),
                'ongoing' => Tournament::where('status', 'ongoing')->count(),
                'completed' => Tournament::where('status', 'completed')->count(),
            ],
            'transactions' => [
                'total' => Transaction::count(),
                'today' => Transaction::whereDate('created_at', today())->count(),
                'this_week' => Transaction::where('created_at', '>=', now()->subWeek())->count(),
                'total_amount' => Transaction::where('type', 'credit')->sum('amount'),
            ],
        ];
    }

    /**
     * Get recent activity
     */
    private function getRecentActivity(): array
    {
        $activities = [];

        // Recent users
        $recentUsers = User::latest()->take(5)->get(['id', 'nickname', 'created_at']);
        foreach ($recentUsers as $user) {
            $activities[] = [
                'type' => 'user_registration',
                'message' => "New user registered: {$user->nickname}",
                'timestamp' => $user->created_at,
                'icon' => 'user-plus',
                'color' => 'green',
            ];
        }

        // Recent bookings
        $recentBookings = Booking::with('user')->latest()->take(5)->get();
        foreach ($recentBookings as $booking) {
            $activities[] = [
                'type' => 'booking_created',
                'message' => "New booking by {$booking->user->nickname}",
                'timestamp' => $booking->created_at,
                'icon' => 'calendar',
                'color' => 'blue',
            ];
        }

        // Recent challenges
        $recentChallenges = Challenge::with(['challenger', 'opponent'])->latest()->take(5)->get();
        foreach ($recentChallenges as $challenge) {
            $activities[] = [
                'type' => 'challenge_created',
                'message' => "Challenge: {$challenge->challenger->nickname} vs {$challenge->opponent->nickname}",
                'timestamp' => $challenge->created_at,
                'icon' => 'sword',
                'color' => 'orange',
            ];
        }

        // Sort by timestamp and return latest 10
        usort($activities, function ($a, $b) {
            return $b['timestamp'] <=> $a['timestamp'];
        });

        return array_slice($activities, 0, 10);
    }

    /**
     * Get feature status overview
     */
    private function getFeatureStatus(): array
    {
        $features = AdminFeatureControl::all();
        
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
     * Get content status overview
     */
    private function getContentStatus(): array
    {
        $content = DynamicContent::all();
        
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
     * Get settings overview
     */
    private function getSettingsOverview(): array
    {
        $settings = AppSetting::all();
        
        return [
            'total' => $settings->count(),
            'public' => $settings->where('is_public', true)->count(),
            'private' => $settings->where('is_public', false)->count(),
            'editable' => $settings->where('is_editable', true)->count(),
            'read_only' => $settings->where('is_editable', false)->count(),
            'by_category' => $settings->groupBy('category')->map(function ($categorySettings) {
                return [
                    'total' => $categorySettings->count(),
                    'public' => $categorySettings->where('is_public', true)->count(),
                    'private' => $categorySettings->where('is_public', false)->count(),
                ];
            }),
        ];
    }

    /**
     * Get system health status
     */
    public function getSystemHealth(): JsonResponse
    {
        $health = [
            'database' => $this->checkDatabaseHealth(),
            'features' => $this->checkFeaturesHealth(),
            'content' => $this->checkContentHealth(),
            'settings' => $this->checkSettingsHealth(),
        ];

        $overallStatus = 'healthy';
        foreach ($health as $component => $status) {
            if ($status['status'] === 'warning' || $status['status'] === 'error') {
                $overallStatus = $status['status'];
                break;
            }
        }

        return response()->json([
            'success' => true,
            'data' => [
                'overall_status' => $overallStatus,
                'components' => $health,
                'timestamp' => now(),
            ]
        ]);
    }

    /**
     * Check database health
     */
    private function checkDatabaseHealth(): array
    {
        try {
            DB::connection()->getPdo();
            return [
                'status' => 'healthy',
                'message' => 'Database connection successful',
                'details' => []
            ];
        } catch (\Exception $e) {
            return [
                'status' => 'error',
                'message' => 'Database connection failed',
                'details' => [$e->getMessage()]
            ];
        }
    }

    /**
     * Check features health
     */
    private function checkFeaturesHealth(): array
    {
        $totalFeatures = AdminFeatureControl::count();
        $enabledFeatures = AdminFeatureControl::where('is_enabled', true)->count();
        
        $issues = [];
        if ($totalFeatures === 0) {
            $issues[] = 'No features configured';
        }
        
        if ($enabledFeatures === 0) {
            $issues[] = 'No features enabled';
        }

        return [
            'status' => empty($issues) ? 'healthy' : 'warning',
            'message' => "{$enabledFeatures}/{$totalFeatures} features enabled",
            'details' => $issues
        ];
    }

    /**
     * Check content health
     */
    private function checkContentHealth(): array
    {
        $totalContent = DynamicContent::count();
        $activeContent = DynamicContent::where('is_active', true)->count();
        
        $issues = [];
        if ($totalContent === 0) {
            $issues[] = 'No dynamic content configured';
        }
        
        if ($activeContent === 0) {
            $issues[] = 'No active content';
        }

        return [
            'status' => empty($issues) ? 'healthy' : 'warning',
            'message' => "{$activeContent}/{$totalContent} content items active",
            'details' => $issues
        ];
    }

    /**
     * Check settings health
     */
    private function checkSettingsHealth(): array
    {
        $totalSettings = AppSetting::count();
        $publicSettings = AppSetting::where('is_public', true)->count();
        
        $issues = [];
        if ($totalSettings === 0) {
            $issues[] = 'No app settings configured';
        }

        return [
            'status' => empty($issues) ? 'healthy' : 'warning',
            'message' => "{$publicSettings}/{$totalSettings} settings public",
            'details' => $issues
        ];
    }

    /**
     * Get admin activity log
     */
    public function getActivityLog(Request $request): JsonResponse
    {
        $user = $request->user();
        
        if (!$user->is_admin) {
            return response()->json([
                'success' => false,
                'message' => 'Unauthorized access'
            ], 403);
        }

        $limit = $request->get('limit', 50);
        $offset = $request->get('offset', 0);

        // Get recent admin activities from various tables
        $activities = collect();

        // Feature control updates
        $featureUpdates = AdminFeatureControl::with('updatedBy')
            ->whereNotNull('updated_by')
            ->latest('updated_at')
            ->limit($limit)
            ->get();

        foreach ($featureUpdates as $feature) {
            $activities->push([
                'type' => 'feature_update',
                'action' => 'Feature updated',
                'target' => $feature->feature_name,
                'admin' => $feature->updatedBy->nickname ?? 'Unknown',
                'timestamp' => $feature->updated_at,
                'details' => [
                    'feature_key' => $feature->feature_key,
                    'enabled' => $feature->is_enabled,
                    'visible' => $feature->is_visible,
                ]
            ]);
        }

        // Content updates
        $contentUpdates = DynamicContent::with('updatedBy')
            ->whereNotNull('updated_by')
            ->latest('updated_at')
            ->limit($limit)
            ->get();

        foreach ($contentUpdates as $content) {
            $activities->push([
                'type' => 'content_update',
                'action' => 'Content updated',
                'target' => $content->title,
                'admin' => $content->updatedBy->nickname ?? 'Unknown',
                'timestamp' => $content->updated_at,
                'details' => [
                    'content_key' => $content->content_key,
                    'section' => $content->section,
                    'active' => $content->is_active,
                ]
            ]);
        }

        // Settings updates
        $settingsUpdates = AppSetting::with('updatedBy')
            ->whereNotNull('updated_by')
            ->latest('updated_at')
            ->limit($limit)
            ->get();

        foreach ($settingsUpdates as $setting) {
            $activities->push([
                'type' => 'setting_update',
                'action' => 'Setting updated',
                'target' => $setting->setting_name,
                'admin' => $setting->updatedBy->nickname ?? 'Unknown',
                'timestamp' => $setting->updated_at,
                'details' => [
                    'setting_key' => $setting->setting_key,
                    'category' => $setting->category,
                    'value' => $setting->setting_value,
                ]
            ]);
        }

        // Sort by timestamp and paginate
        $sortedActivities = $activities->sortByDesc('timestamp')->values();
        $paginatedActivities = $sortedActivities->slice($offset, $limit)->values();

        return response()->json([
            'success' => true,
            'data' => [
                'activities' => $paginatedActivities,
                'total' => $sortedActivities->count(),
                'limit' => $limit,
                'offset' => $offset,
            ]
        ]);
    }

    /**
     * Get all users for admin management
     */
    public function getUsers(Request $request): JsonResponse
    {
        $user = $request->user();
        
        if (!$user->is_admin) {
            return response()->json([
                'success' => false,
                'message' => 'Unauthorized access'
            ], 403);
        }

        $users = User::with(['profile', 'wallet'])
            ->orderBy('created_at', 'desc')
            ->paginate(20);

        return response()->json([
            'success' => true,
            'data' => $users->items(),
            'pagination' => [
                'current_page' => $users->currentPage(),
                'last_page' => $users->lastPage(),
                'per_page' => $users->perPage(),
                'total' => $users->total()
            ]
        ]);
    }

    /**
     * Get specific user details
     */
    public function getUser(Request $request, $id): JsonResponse
    {
        $user = $request->user();
        
        if (!$user->is_admin) {
            return response()->json([
                'success' => false,
                'message' => 'Unauthorized access'
            ], 403);
        }

        $targetUser = User::with(['profile', 'wallet', 'bookings', 'challenges'])
            ->findOrFail($id);

        return response()->json([
            'success' => true,
            'data' => $targetUser
        ]);
    }

    /**
     * Ban a user
     */
    public function banUser(Request $request, $id): JsonResponse
    {
        $user = $request->user();
        
        if (!$user->is_admin) {
            return response()->json([
                'success' => false,
                'message' => 'Unauthorized access'
            ], 403);
        }

        $targetUser = User::findOrFail($id);
        
        if ($targetUser->is_admin) {
            return response()->json([
                'success' => false,
                'message' => 'Cannot ban admin users'
            ], 400);
        }

        $targetUser->update(['is_active' => false]);

        return response()->json([
            'success' => true,
            'message' => 'User banned successfully'
        ]);
    }

    /**
     * Unban a user
     */
    public function unbanUser(Request $request, $id): JsonResponse
    {
        $user = $request->user();
        
        if (!$user->is_admin) {
            return response()->json([
                'success' => false,
                'message' => 'Unauthorized access'
            ], 403);
        }

        $targetUser = User::findOrFail($id);
        $targetUser->update(['is_active' => true]);

        return response()->json([
            'success' => true,
            'message' => 'User unbanned successfully'
        ]);
    }

    /**
     * Impersonate a user
     */
    public function impersonateUser(Request $request, $id): JsonResponse
    {
        $user = $request->user();
        
        if (!$user->is_admin) {
            return response()->json([
                'success' => false,
                'message' => 'Unauthorized access'
            ], 403);
        }

        $targetUser = User::findOrFail($id);
        
        // Create impersonation token
        $token = $targetUser->createToken('impersonation')->plainTextToken;

        return response()->json([
            'success' => true,
            'message' => 'Impersonation token created',
            'data' => [
                'token' => $token,
                'user' => $targetUser
            ]
        ]);
    }

    /**
     * Update user information
     */
    public function updateUser(Request $request, $id): JsonResponse
    {
        $user = $request->user();
        
        if (!$user->is_admin) {
            return response()->json([
                'success' => false,
                'message' => 'Unauthorized access'
            ], 403);
        }

        $targetUser = User::findOrFail($id);
        
        $validated = $request->validate([
            'nickname' => 'sometimes|string|max:255',
            'email' => 'sometimes|email|unique:users,email,' . $id,
            'phone' => 'sometimes|string|unique:users,phone,' . $id,
            'is_active' => 'sometimes|boolean',
            'is_admin' => 'sometimes|boolean'
        ]);

        $targetUser->update($validated);

        return response()->json([
            'success' => true,
            'message' => 'User updated successfully',
            'data' => $targetUser
        ]);
    }

    /**
     * Delete a user
     */
    public function deleteUser(Request $request, $id): JsonResponse
    {
        $user = $request->user();
        
        if (!$user->is_admin) {
            return response()->json([
                'success' => false,
                'message' => 'Unauthorized access'
            ], 403);
        }

        $targetUser = User::findOrFail($id);
        
        if ($targetUser->is_admin) {
            return response()->json([
                'success' => false,
                'message' => 'Cannot delete admin users'
            ], 400);
        }

        $targetUser->delete();

        return response()->json([
            'success' => true,
            'message' => 'User deleted successfully'
        ]);
    }

    /**
     * Get maintenance tasks for attendant
     */
    public function getMaintenanceTasks(Request $request): JsonResponse
    {
        $user = $request->user();
        
        if (!$user->is_attendant) {
            return response()->json([
                'success' => false,
                'message' => 'Unauthorized access'
            ], 403);
        }

        // Mock data for now - replace with actual database queries
        $maintenanceTasks = [
            [
                'id' => '1',
                'table' => 'Table 2',
                'task' => 'Clean table surface and replace chalk',
                'type' => 'cleaning',
                'priority' => 'medium',
                'status' => 'scheduled',
                'scheduledTime' => '2024-12-20T16:00:00Z',
                'estimatedDuration' => 30,
                'assignedTo' => $user->nickname
            ],
            [
                'id' => '2',
                'table' => 'Table 4',
                'task' => 'Replace broken cue stick holder',
                'type' => 'repair',
                'priority' => 'high',
                'status' => 'in_progress',
                'scheduledTime' => '2024-12-20T15:30:00Z',
                'estimatedDuration' => 45,
                'assignedTo' => $user->nickname
            ]
        ];

        return response()->json([
            'success' => true,
            'data' => $maintenanceTasks
        ]);
    }

    /**
     * Get inventory for attendant
     */
    public function getInventory(Request $request): JsonResponse
    {
        $user = $request->user();
        
        if (!$user->is_attendant) {
            return response()->json([
                'success' => false,
                'message' => 'Unauthorized access'
            ], 403);
        }

        // Mock data for now - replace with actual database queries
        $inventory = [
            [
                'id' => '1',
                'name' => 'Chalk',
                'category' => 'chalk',
                'currentStock' => 5,
                'minStock' => 10,
                'maxStock' => 50,
                'lastRestocked' => '2024-12-18T10:00:00Z',
                'status' => 'low_stock'
            ],
            [
                'id' => '2',
                'name' => 'Cue Sticks',
                'category' => 'cue_sticks',
                'currentStock' => 12,
                'minStock' => 8,
                'maxStock' => 20,
                'lastRestocked' => '2024-12-15T14:00:00Z',
                'status' => 'in_stock'
            ]
        ];

        return response()->json([
            'success' => true,
            'data' => $inventory
        ]);
    }

    /**
     * Get shifts for attendant
     */
    public function getShifts(Request $request): JsonResponse
    {
        $user = $request->user();
        
        if (!$user->is_attendant) {
            return response()->json([
                'success' => false,
                'message' => 'Unauthorized access'
            ], 403);
        }

        // Mock data for now - replace with actual database queries
        $shifts = [
            [
                'id' => '1',
                'attendant' => $user->nickname,
                'startTime' => '2024-12-20T08:00:00Z',
                'endTime' => '2024-12-20T16:00:00Z',
                'status' => 'active',
                'tablesManaged' => 6,
                'customersServed' => 24,
                'issuesResolved' => 8
            ]
        ];

        return response()->json([
            'success' => true,
            'data' => $shifts
        ]);
    }

    /**
     * Complete maintenance task
     */
    public function completeMaintenanceTask(Request $request, $id): JsonResponse
    {
        $user = $request->user();
        
        if (!$user->is_attendant) {
            return response()->json([
                'success' => false,
                'message' => 'Unauthorized access'
            ], 403);
        }

        // TODO: Implement actual maintenance task completion logic
        return response()->json([
            'success' => true,
            'message' => 'Maintenance task completed successfully'
        ]);
    }

    /**
     * Restock inventory item
     */
    public function restockInventory(Request $request, $id): JsonResponse
    {
        $user = $request->user();
        
        if (!$user->is_attendant) {
            return response()->json([
                'success' => false,
                'message' => 'Unauthorized access'
            ], 403);
        }

        $validated = $request->validate([
            'quantity' => 'required|integer|min:1'
        ]);

        // TODO: Implement actual inventory restocking logic
        return response()->json([
            'success' => true,
            'message' => 'Inventory restocked successfully'
        ]);
    }

    /**
     * Start shift
     */
    public function startShift(Request $request): JsonResponse
    {
        $user = $request->user();
        
        if (!$user->is_attendant) {
            return response()->json([
                'success' => false,
                'message' => 'Unauthorized access'
            ], 403);
        }

        // TODO: Implement actual shift start logic
        return response()->json([
            'success' => true,
            'message' => 'Shift started successfully'
        ]);
    }

    /**
     * End shift
     */
    public function endShift(Request $request): JsonResponse
    {
        $user = $request->user();
        
        if (!$user->is_attendant) {
            return response()->json([
                'success' => false,
                'message' => 'Unauthorized access'
            ], 403);
        }

        // TODO: Implement actual shift end logic
        return response()->json([
            'success' => true,
            'message' => 'Shift ended successfully'
        ]);
    }

    /**
     * Get booking optimization data for agent
     */
    public function getBookingOptimization(Request $request): JsonResponse
    {
        $user = $request->user();
        
        if (!$user->is_agent) {
            return response()->json([
                'success' => false,
                'message' => 'Unauthorized access'
            ], 403);
        }

        // Mock data for now - replace with actual database queries
        $bookingOptimization = [
            [
                'id' => '1',
                'venue' => 'Lagos Pool Hall',
                'table' => 'Table 3',
                'timeSlot' => '14:00-16:00',
                'demand' => 'high',
                'price' => 8000,
                'suggestedPrice' => 10000,
                'occupancy' => 95
            ],
            [
                'id' => '2',
                'venue' => 'Abuja Billiards Center',
                'table' => 'Table 1',
                'timeSlot' => '16:30-18:30',
                'demand' => 'medium',
                'price' => 7500,
                'suggestedPrice' => 8000,
                'occupancy' => 75
            ]
        ];

        return response()->json([
            'success' => true,
            'data' => $bookingOptimization
        ]);
    }

    /**
     * Get revenue forecast for agent
     */
    public function getRevenueForecast(Request $request): JsonResponse
    {
        $user = $request->user();
        
        if (!$user->is_agent) {
            return response()->json([
                'success' => false,
                'message' => 'Unauthorized access'
            ], 403);
        }

        // Mock data for now - replace with actual database queries
        $revenueForecast = [
            ['period' => 'Jan 2024', 'actual' => 1200000, 'forecast' => 1250000, 'confidence' => 85, 'trend' => 'up'],
            ['period' => 'Feb 2024', 'actual' => 1350000, 'forecast' => 1300000, 'confidence' => 90, 'trend' => 'up'],
            ['period' => 'Mar 2024', 'actual' => 1280000, 'forecast' => 1350000, 'confidence' => 80, 'trend' => 'down'],
            ['period' => 'Apr 2024', 'actual' => 1420000, 'forecast' => 1400000, 'confidence' => 88, 'trend' => 'up'],
            ['period' => 'May 2024', 'actual' => 1380000, 'forecast' => 1450000, 'confidence' => 82, 'trend' => 'down'],
            ['period' => 'Jun 2024', 'actual' => 1550000, 'forecast' => 1500000, 'confidence' => 92, 'trend' => 'up']
        ];

        return response()->json([
            'success' => true,
            'data' => $revenueForecast
        ]);
    }

    /**
     * Get customer analytics for agent
     */
    public function getCustomerAnalytics(Request $request): JsonResponse
    {
        $user = $request->user();
        
        if (!$user->is_agent) {
            return response()->json([
                'success' => false,
                'message' => 'Unauthorized access'
            ], 403);
        }

        // Mock data for now - replace with actual database queries
        $customerAnalytics = [
            [
                'id' => '1',
                'name' => 'KingSlayer',
                'email' => 'kingslayer@email.com',
                'totalBookings' => 45,
                'totalSpent' => 360000,
                'lastVisit' => '2024-12-20',
                'loyaltyTier' => 'platinum',
                'satisfaction' => 4.9
            ],
            [
                'id' => '2',
                'name' => 'PoolMaster',
                'email' => 'poolmaster@email.com',
                'totalBookings' => 32,
                'totalSpent' => 256000,
                'lastVisit' => '2024-12-19',
                'loyaltyTier' => 'gold',
                'satisfaction' => 4.7
            ]
        ];

        return response()->json([
            'success' => true,
            'data' => $customerAnalytics
        ]);
    }
}
