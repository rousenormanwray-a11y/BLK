<?php

namespace App\Http\Controllers;

use App\Models\Crew;
use App\Models\CrewInvitation;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Mail;

class CrewInvitationController extends Controller
{
    /**
     * Send invitation to join crew
     */
    public function sendInvitation(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'crew_id' => 'required|exists:crews,id',
            'invitee_email' => 'required_without:invitee_phone|email|max:255',
            'invitee_phone' => 'required_without:invitee_email|string|max:15',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        $user = $request->user();
        $crew = Crew::findOrFail($request->crew_id);

        // Check if user can invite (owner or admin)
        $userMembership = $crew->members()->where('user_id', $user->id)->first();
        if (!$userMembership || !in_array($userMembership->role, ['owner', 'admin'])) {
            return response()->json([
                'success' => false,
                'message' => 'You do not have permission to invite members to this crew'
            ], 403);
        }

        // Check if crew has space
        if (!$crew->canInviteMembers()) {
            return response()->json([
                'success' => false,
                'message' => 'Crew is at maximum capacity'
            ], 400);
        }

        // Check if user is already a member
        $existingMember = $crew->members()->where('user_id', $request->invitee_user_id)->exists();
        if ($existingMember) {
            return response()->json([
                'success' => false,
                'message' => 'User is already a member of this crew'
            ], 400);
        }

        // Check for existing pending invitation
        $existingInvitation = CrewInvitation::where('crew_id', $crew->id)
            ->where(function ($query) use ($request) {
                $query->where('invitee_email', $request->invitee_email)
                      ->orWhere('invitee_phone', $request->invitee_phone);
            })
            ->where('status', 'pending')
            ->where('expires_at', '>', now())
            ->first();

        if ($existingInvitation) {
            return response()->json([
                'success' => false,
                'message' => 'An invitation has already been sent to this user'
            ], 400);
        }

        DB::beginTransaction();
        
        try {
            $invitation = CrewInvitation::create([
                'crew_id' => $crew->id,
                'invited_by_user_id' => $user->id,
                'invitee_email' => $request->invitee_email,
                'invitee_phone' => $request->invitee_phone,
                'invitee_user_id' => $request->invitee_user_id,
                'status' => 'pending',
            ]);

            // Send notification (email/SMS)
            $this->sendInvitationNotification($invitation);

            DB::commit();

            return response()->json([
                'success' => true,
                'message' => 'Invitation sent successfully',
                'data' => $invitation
            ]);

        } catch (\Exception $e) {
            DB::rollBack();
            
            return response()->json([
                'success' => false,
                'message' => 'Failed to send invitation',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Accept invitation
     */
    public function acceptInvitation(Request $request, string $token): JsonResponse
    {
        $invitation = CrewInvitation::where('invitation_token', $token)
            ->where('status', 'pending')
            ->where('expires_at', '>', now())
            ->first();

        if (!$invitation) {
            return response()->json([
                'success' => false,
                'message' => 'Invalid or expired invitation'
            ], 404);
        }

        $user = $request->user();
        $crew = $invitation->crew;

        // Check if crew still has space
        if (!$crew->canInviteMembers()) {
            return response()->json([
                'success' => false,
                'message' => 'Crew is at maximum capacity'
            ], 400);
        }

        // Check if user is already a member
        $existingMember = $crew->members()->where('user_id', $user->id)->exists();
        if ($existingMember) {
            return response()->json([
                'success' => false,
                'message' => 'You are already a member of this crew'
            ], 400);
        }

        DB::beginTransaction();
        
        try {
            // Update invitation
            $invitation->update([
                'status' => 'accepted',
                'responded_at' => now(),
                'invitee_user_id' => $user->id,
            ]);

            // Add user to crew
            $crew->members()->create([
                'user_id' => $user->id,
                'role' => 'member',
                'status' => 'active',
                'joined_at' => now(),
            ]);

            DB::commit();

            return response()->json([
                'success' => true,
                'message' => 'Successfully joined the crew!',
                'data' => [
                    'crew' => $crew->load(['members', 'owner']),
                    'invitation' => $invitation
                ]
            ]);

        } catch (\Exception $e) {
            DB::rollBack();
            
            return response()->json([
                'success' => false,
                'message' => 'Failed to accept invitation',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Decline invitation
     */
    public function declineInvitation(Request $request, string $token): JsonResponse
    {
        $invitation = CrewInvitation::where('invitation_token', $token)
            ->where('status', 'pending')
            ->where('expires_at', '>', now())
            ->first();

        if (!$invitation) {
            return response()->json([
                'success' => false,
                'message' => 'Invalid or expired invitation'
            ], 404);
        }

        $invitation->update([
            'status' => 'declined',
            'responded_at' => now(),
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Invitation declined'
        ]);
    }

    /**
     * Get user's pending invitations
     */
    public function getPendingInvitations(Request $request): JsonResponse
    {
        $user = $request->user();
        
        $invitations = CrewInvitation::where('invitee_user_id', $user->id)
            ->orWhere('invitee_email', $user->email)
            ->orWhere('invitee_phone', $user->phone)
            ->where('status', 'pending')
            ->where('expires_at', '>', now())
            ->with(['crew', 'invitedBy'])
            ->get();

        return response()->json([
            'success' => true,
            'data' => $invitations
        ]);
    }

    /**
     * Send invitation notification
     */
    private function sendInvitationNotification(CrewInvitation $invitation): void
    {
        // TODO: Implement email/SMS notification
        // For now, we'll just log it
        \Log::info('Crew invitation sent', [
            'crew_id' => $invitation->crew_id,
            'invitee_email' => $invitation->invitee_email,
            'invitee_phone' => $invitation->invitee_phone,
            'token' => $invitation->invitation_token
        ]);
    }
}
