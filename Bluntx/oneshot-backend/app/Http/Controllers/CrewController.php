<?php

namespace App\Http\Controllers;

use App\Models\Crew;
use App\Models\CrewMember;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Facades\DB;

class CrewController extends Controller
{
    /**
     * Get all crews
     */
    public function index(Request $request): JsonResponse
    {
        $user = $request->user();
        
        $crews = Crew::with(['members', 'owner'])
            ->withCount('members')
            ->orderBy('created_at', 'desc')
            ->paginate(20);
        
        // Add user's relationship to each crew
        $crews->getCollection()->transform(function ($crew) use ($user) {
            $crew->is_joined = $crew->members()->where('user_id', $user->id)->exists();
            $crew->is_owner = $crew->owner_id === $user->id;
            return $crew;
        });
        
        return response()->json([
            'success' => true,
            'data' => $crews
        ]);
    }

    /**
     * Create a new crew
     */
    public function store(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'name' => 'required|string|max:100|unique:crews,name',
            'description' => 'required|string|max:500',
            'max_members' => 'required|integer|min:2|max:20',
            'is_private' => 'sometimes|boolean',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        $user = $request->user();

        DB::beginTransaction();
        
        try {
            // Create crew
            $crew = Crew::create([
                'name' => $request->name,
                'description' => $request->description,
                'max_members' => $request->max_members,
                'owner_id' => $user->id,
                'is_private' => $request->is_private ?? false,
                'status' => 'active',
            ]);

            // Add owner as first member
            CrewMember::create([
                'crew_id' => $crew->id,
                'user_id' => $user->id,
                'role' => 'owner',
                'status' => 'active',
                'joined_at' => now(),
            ]);

            DB::commit();

            return response()->json([
                'success' => true,
                'message' => 'Crew created successfully',
                'data' => $crew->load(['members', 'owner'])
            ]);

        } catch (\Exception $e) {
            DB::rollBack();
            
            return response()->json([
                'success' => false,
                'message' => 'Failed to create crew',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Get crew details
     */
    public function show(Request $request, $id): JsonResponse
    {
        $user = $request->user();
        
        $crew = Crew::with(['members.user', 'owner'])
            ->withCount('members')
            ->find($id);
        
        if (!$crew) {
            return response()->json([
                'success' => false,
                'message' => 'Crew not found'
            ], 404);
        }

        $crew->is_joined = $crew->members()->where('user_id', $user->id)->exists();
        $crew->is_owner = $crew->owner_id === $user->id;

        return response()->json([
            'success' => true,
            'data' => $crew
        ]);
    }

    /**
     * Join a crew
     */
    public function join(Request $request, $id): JsonResponse
    {
        $user = $request->user();
        
        $crew = Crew::find($id);
        
        if (!$crew) {
            return response()->json([
                'success' => false,
                'message' => 'Crew not found'
            ], 404);
        }

        // Check if crew is full
        if ($crew->members()->count() >= $crew->max_members) {
            return response()->json([
                'success' => false,
                'message' => 'Crew is full'
            ], 400);
        }

        // Check if user is already a member
        if ($crew->members()->where('user_id', $user->id)->exists()) {
            return response()->json([
                'success' => false,
                'message' => 'You are already a member of this crew'
            ], 400);
        }

        try {
            CrewMember::create([
                'crew_id' => $crew->id,
                'user_id' => $user->id,
                'role' => 'member',
                'status' => 'active',
                'joined_at' => now(),
            ]);

            return response()->json([
                'success' => true,
                'message' => 'Successfully joined crew',
                'data' => $crew->fresh()->load(['members', 'owner'])
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to join crew',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Leave a crew
     */
    public function leave(Request $request, $id): JsonResponse
    {
        $user = $request->user();
        
        $crew = Crew::find($id);
        
        if (!$crew) {
            return response()->json([
                'success' => false,
                'message' => 'Crew not found'
            ], 404);
        }

        // Check if user is the owner
        if ($crew->owner_id === $user->id) {
            return response()->json([
                'success' => false,
                'message' => 'Crew owner cannot leave. Transfer ownership or delete crew instead.'
            ], 400);
        }

        $membership = $crew->members()->where('user_id', $user->id)->first();
        
        if (!$membership) {
            return response()->json([
                'success' => false,
                'message' => 'You are not a member of this crew'
            ], 400);
        }

        try {
            $membership->delete();

            return response()->json([
                'success' => true,
                'message' => 'Successfully left crew'
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to leave crew',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Get user's crews
     */
    public function myCrews(Request $request): JsonResponse
    {
        $user = $request->user();
        
        $crews = Crew::whereHas('members', function ($query) use ($user) {
            $query->where('user_id', $user->id);
        })
        ->with(['members', 'owner'])
        ->withCount('members')
        ->orderBy('created_at', 'desc')
        ->get();

        // Add user's relationship to each crew
        $crews->transform(function ($crew) use ($user) {
            $crew->is_joined = true;
            $crew->is_owner = $crew->owner_id === $user->id;
            return $crew;
        });
        
        return response()->json([
            'success' => true,
            'data' => $crews
        ]);
    }
}
