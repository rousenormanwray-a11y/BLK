<?php

namespace App\Http\Controllers;

use App\Models\Dispute;
use App\Models\DisputeEvidence;
use App\Models\User;
use App\Services\NotificationService;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Facades\DB;

class DisputeResolutionController extends Controller
{
    protected NotificationService $notificationService;

    public function __construct(NotificationService $notificationService)
    {
        $this->notificationService = $notificationService;
    }

    /**
     * Get all disputes with filtering and pagination
     */
    public function index(Request $request): JsonResponse
    {
        $query = Dispute::with(['reporter', 'reportedUser', 'assignedAdmin', 'evidence']);

        // Apply filters
        if ($request->has('status')) {
            $query->where('status', $request->status);
        }

        if ($request->has('priority')) {
            $query->where('priority', $request->priority);
        }

        if ($request->has('type')) {
            $query->where('type', $request->type);
        }

        if ($request->has('search')) {
            $search = $request->search;
            $query->where(function($q) use ($search) {
                $q->where('title', 'like', "%{$search}%")
                  ->orWhere('description', 'like', "%{$search}%")
                  ->orWhereHas('reporter', function($userQuery) use ($search) {
                      $userQuery->where('nickname', 'like', "%{$search}%");
                  });
            });
        }

        // Apply sorting
        $sortBy = $request->get('sort_by', 'created_at');
        $sortOrder = $request->get('sort_order', 'desc');
        $query->orderBy($sortBy, $sortOrder);

        $disputes = $query->paginate($request->get('per_page', 15));

        return response()->json([
            'success' => true,
            'data' => $disputes
        ]);
    }

    /**
     * Get a specific dispute
     */
    public function show(string $id): JsonResponse
    {
        $dispute = Dispute::with(['reporter', 'reportedUser', 'assignedAdmin', 'evidence'])
            ->findOrFail($id);

        return response()->json([
            'success' => true,
            'data' => $dispute
        ]);
    }

    /**
     * Create a new dispute
     */
    public function store(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'type' => 'required|in:match_dispute,payment_dispute,venue_dispute,user_conduct,technical_issue,other',
            'title' => 'required|string|max:255',
            'description' => 'required|string|max:2000',
            'reported_user_id' => 'nullable|exists:users,id',
            'match_id' => 'nullable|exists:matches,id',
            'venue_id' => 'nullable|exists:venues,id',
            'priority' => 'required|in:low,medium,high,urgent',
            'evidence' => 'nullable|array',
            'evidence.*.type' => 'required|in:image,video,audio,document,screenshot,log',
            'evidence.*.file' => 'required|file|max:10240', // 10MB max
            'evidence.*.description' => 'nullable|string|max:500'
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        try {
            DB::beginTransaction();

            $dispute = Dispute::create([
                'type' => $request->type,
                'title' => $request->title,
                'description' => $request->description,
                'reporter_id' => auth()->id(),
                'reported_user_id' => $request->reported_user_id,
                'match_id' => $request->match_id,
                'venue_id' => $request->venue_id,
                'priority' => $request->priority,
                'status' => 'open'
            ]);

            // Handle evidence uploads
            if ($request->has('evidence')) {
                foreach ($request->evidence as $evidenceData) {
                    $file = $evidenceData['file'];
                    $filename = time() . '_' . $file->getClientOriginalName();
                    $path = $file->storeAs('dispute_evidence', $filename, 's3');

                    DisputeEvidence::create([
                        'dispute_id' => $dispute->id,
                        'type' => $evidenceData['type'],
                        'filename' => $file->getClientOriginalName(),
                        'file_path' => $path,
                        'file_size' => $file->getSize(),
                        'description' => $evidenceData['description'] ?? null,
                        'uploaded_by' => auth()->id()
                    ]);
                }
            }

            // Notify admins
            $this->notifyAdminsOfNewDispute($dispute);

            DB::commit();

            return response()->json([
                'success' => true,
                'message' => 'Dispute created successfully',
                'data' => $dispute->load(['reporter', 'reportedUser', 'evidence'])
            ], 201);

        } catch (\Exception $e) {
            DB::rollBack();
            
            return response()->json([
                'success' => false,
                'message' => 'Failed to create dispute',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Update dispute status
     */
    public function updateStatus(Request $request, string $id): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'status' => 'required|in:open,under_review,resolved,closed,escalated',
            'admin_notes' => 'nullable|string|max:1000',
            'resolution' => 'nullable|string|max:1000',
            'assigned_admin_id' => 'nullable|exists:users,id'
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        $dispute = Dispute::findOrFail($id);

        $updateData = [
            'status' => $request->status,
            'admin_notes' => $request->admin_notes,
            'resolution' => $request->resolution,
            'assigned_admin_id' => $request->assigned_admin_id
        ];

        if ($request->status === 'resolved' || $request->status === 'closed') {
            $updateData['resolved_at'] = now();
        }

        $dispute->update($updateData);

        // Notify reporter of status change
        $this->notifyReporterOfStatusChange($dispute);

        return response()->json([
            'success' => true,
            'message' => 'Dispute status updated successfully',
            'data' => $dispute->load(['reporter', 'reportedUser', 'assignedAdmin'])
        ]);
    }

    /**
     * Add admin notes to dispute
     */
    public function addNote(Request $request, string $id): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'note' => 'required|string|max:1000'
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        $dispute = Dispute::findOrFail($id);
        
        $currentNotes = $dispute->admin_notes ?? '';
        $newNote = "[" . now()->format('Y-m-d H:i:s') . "] " . auth()->user()->nickname . ": " . $request->note;
        
        $dispute->update([
            'admin_notes' => $currentNotes ? $currentNotes . "\n\n" . $newNote : $newNote
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Note added successfully',
            'data' => $dispute
        ]);
    }

    /**
     * Assign dispute to admin
     */
    public function assign(Request $request, string $id): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'admin_id' => 'required|exists:users,id'
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        $dispute = Dispute::findOrFail($id);
        $admin = User::findOrFail($request->admin_id);

        $dispute->update([
            'assigned_admin_id' => $admin->id,
            'status' => 'under_review'
        ]);

        // Notify assigned admin
        $this->notificationService->notifyUser($admin, 'dispute_assigned', [
            'dispute_id' => $dispute->id,
            'dispute_title' => $dispute->title,
            'reporter_nickname' => $dispute->reporter->nickname
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Dispute assigned successfully',
            'data' => $dispute->load(['reporter', 'reportedUser', 'assignedAdmin'])
        ]);
    }

    /**
     * Get dispute statistics
     */
    public function getStats(): JsonResponse
    {
        $stats = [
            'total_disputes' => Dispute::count(),
            'open_disputes' => Dispute::where('status', 'open')->count(),
            'under_review_disputes' => Dispute::where('status', 'under_review')->count(),
            'resolved_disputes' => Dispute::where('status', 'resolved')->count(),
            'closed_disputes' => Dispute::where('status', 'closed')->count(),
            'escalated_disputes' => Dispute::where('status', 'escalated')->count(),
            'disputes_by_type' => Dispute::selectRaw('type, COUNT(*) as count')
                ->groupBy('type')
                ->pluck('count', 'type'),
            'disputes_by_priority' => Dispute::selectRaw('priority, COUNT(*) as count')
                ->groupBy('priority')
                ->pluck('count', 'priority'),
            'average_resolution_time' => $this->calculateAverageResolutionTime(),
            'disputes_this_month' => Dispute::whereMonth('created_at', now()->month)->count(),
            'disputes_last_month' => Dispute::whereMonth('created_at', now()->subMonth()->month)->count()
        ];

        return response()->json([
            'success' => true,
            'data' => $stats
        ]);
    }

    /**
     * Get user's disputes
     */
    public function getUserDisputes(Request $request): JsonResponse
    {
        $userId = $request->get('user_id', auth()->id());
        
        $disputes = Dispute::where('reporter_id', $userId)
            ->with(['reportedUser', 'assignedAdmin', 'evidence'])
            ->orderBy('created_at', 'desc')
            ->paginate($request->get('per_page', 10));

        return response()->json([
            'success' => true,
            'data' => $disputes
        ]);
    }

    /**
     * Escalate dispute
     */
    public function escalate(Request $request, string $id): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'reason' => 'required|string|max:500'
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        $dispute = Dispute::findOrFail($id);

        $dispute->update([
            'status' => 'escalated',
            'escalation_reason' => $request->reason,
            'escalated_at' => now()
        ]);

        // Notify super admins
        $this->notifySuperAdminsOfEscalation($dispute);

        return response()->json([
            'success' => true,
            'message' => 'Dispute escalated successfully',
            'data' => $dispute
        ]);
    }

    /**
     * Calculate average resolution time
     */
    private function calculateAverageResolutionTime(): float
    {
        $resolvedDisputes = Dispute::whereNotNull('resolved_at')
            ->whereNotNull('created_at')
            ->get();

        if ($resolvedDisputes->isEmpty()) {
            return 0;
        }

        $totalHours = $resolvedDisputes->sum(function ($dispute) {
            return $dispute->created_at->diffInHours($dispute->resolved_at);
        });

        return round($totalHours / $resolvedDisputes->count(), 2);
    }

    /**
     * Notify admins of new dispute
     */
    private function notifyAdminsOfNewDispute(Dispute $dispute): void
    {
        $admins = User::whereHas('roles', function($query) {
            $query->whereIn('name', ['admin', 'super_admin']);
        })->get();

        foreach ($admins as $admin) {
            $this->notificationService->notifyUser($admin, 'new_dispute', [
                'dispute_id' => $dispute->id,
                'dispute_title' => $dispute->title,
                'dispute_type' => $dispute->type,
                'priority' => $dispute->priority,
                'reporter_nickname' => $dispute->reporter->nickname
            ]);
        }
    }

    /**
     * Notify reporter of status change
     */
    private function notifyReporterOfStatusChange(Dispute $dispute): void
    {
        $this->notificationService->notifyUser($dispute->reporter, 'dispute_status_changed', [
            'dispute_id' => $dispute->id,
            'dispute_title' => $dispute->title,
            'new_status' => $dispute->status,
            'resolution' => $dispute->resolution
        ]);
    }

    /**
     * Notify super admins of escalation
     */
    private function notifySuperAdminsOfEscalation(Dispute $dispute): void
    {
        $superAdmins = User::whereHas('roles', function($query) {
            $query->where('name', 'super_admin');
        })->get();

        foreach ($superAdmins as $admin) {
            $this->notificationService->notifyUser($admin, 'dispute_escalated', [
                'dispute_id' => $dispute->id,
                'dispute_title' => $dispute->title,
                'escalation_reason' => $dispute->escalation_reason,
                'reporter_nickname' => $dispute->reporter->nickname
            ]);
        }
    }
}
