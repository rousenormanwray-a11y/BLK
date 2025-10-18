<?php

namespace App\Http\Controllers;

use App\Models\KYCVerification;
use App\Models\KYCDocument;
use App\Models\User;
use App\Services\NotificationService;
use App\Services\DocumentVerificationService;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Log;
use Carbon\Carbon;

class KYCVerificationController extends Controller
{
    protected NotificationService $notificationService;
    protected DocumentVerificationService $documentVerificationService;

    public function __construct(
        NotificationService $notificationService,
        DocumentVerificationService $documentVerificationService
    ) {
        $this->notificationService = $notificationService;
        $this->documentVerificationService = $documentVerificationService;
    }

    /**
     * Get user's KYC verification
     */
    public function getVerification(Request $request): JsonResponse
    {
        $user = $request->user();
        
        $verification = KYCVerification::where('user_id', $user->id)
            ->with(['documents'])
            ->first();

        if (!$verification) {
            return response()->json([
                'success' => true,
                'data' => null
            ]);
        }

        return response()->json([
            'success' => true,
            'data' => $verification
        ]);
    }

    /**
     * Submit KYC verification
     */
    public function submit(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'type' => 'required|in:individual,business,seller,staker',
            'level' => 'required|in:basic,intermediate,advanced,premium',
            'personal_info' => 'required|array',
            'personal_info.first_name' => 'required|string|max:255',
            'personal_info.last_name' => 'required|string|max:255',
            'personal_info.middle_name' => 'nullable|string|max:255',
            'personal_info.date_of_birth' => 'required|date|before:today',
            'personal_info.gender' => 'required|in:male,female,other',
            'personal_info.nationality' => 'required|string|max:255',
            'personal_info.phone_number' => 'required|string|max:20',
            'personal_info.email' => 'required|email|max:255',
            'personal_info.address' => 'required|array',
            'personal_info.address.street' => 'required|string|max:255',
            'personal_info.address.city' => 'required|string|max:255',
            'personal_info.address.state' => 'required|string|max:255',
            'personal_info.address.country' => 'required|string|max:255',
            'personal_info.address.postal_code' => 'required|string|max:20',
            'personal_info.occupation' => 'nullable|string|max:255',
            'personal_info.income_range' => 'nullable|string|max:255',
            'business_info' => 'nullable|array',
            'documents' => 'required|array|min:1',
            'documents.*.type' => 'required|string',
            'documents.*.file_name' => 'required|string',
            'documents.*.file_size' => 'required|integer'
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        $user = $request->user();

        // Check if user already has a pending or approved verification
        $existingVerification = KYCVerification::where('user_id', $user->id)
            ->whereIn('status', ['pending', 'approved', 'under_review'])
            ->first();

        if ($existingVerification) {
            return response()->json([
                'success' => false,
                'message' => 'You already have a KYC verification in progress or approved'
            ], 400);
        }

        // Check age requirement for staking
        if ($request->get('type') === 'staker') {
            $age = Carbon::parse($request->get('personal_info.date_of_birth'))->age;
            if ($age < 18) {
                return response()->json([
                    'success' => false,
                    'message' => 'You must be at least 18 years old to stake'
                ], 400);
            }
        }

        try {
            DB::beginTransaction();

            // Create KYC verification
            $verification = KYCVerification::create([
                'user_id' => $user->id,
                'status' => 'pending',
                'type' => $request->get('type'),
                'level' => $request->get('level'),
                'personal_info' => $request->get('personal_info'),
                'business_info' => $request->get('business_info'),
                'verification_date' => now(),
                'expiry_date' => now()->addYear(),
                'created_at' => now(),
                'updated_at' => now()
            ]);

            // Create document records
            foreach ($request->get('documents') as $documentData) {
                $verification->documents()->create([
                    'type' => $documentData['type'],
                    'file_name' => $documentData['file_name'],
                    'file_size' => $documentData['file_size'],
                    'status' => 'pending',
                    'uploaded_at' => now()
                ]);
            }

            // Update user profile with verified information
            $user->update([
                'first_name' => $request->get('personal_info.first_name'),
                'last_name' => $request->get('personal_info.last_name'),
                'phone_number' => $request->get('personal_info.phone_number'),
                'date_of_birth' => $request->get('personal_info.date_of_birth'),
                'nationality' => $request->get('personal_info.nationality'),
                'address' => $request->get('personal_info.address')
            ]);

            DB::commit();

            // Notify admin for review
            $this->notifyAdminForReview($verification);

            Log::info('KYC verification submitted', [
                'user_id' => $user->id,
                'verification_id' => $verification->id,
                'type' => $verification->type
            ]);

            return response()->json([
                'success' => true,
                'message' => 'KYC verification submitted successfully',
                'data' => $verification->load('documents')
            ]);

        } catch (\Exception $e) {
            DB::rollBack();
            
            Log::error('Failed to submit KYC verification', [
                'user_id' => $user->id,
                'error' => $e->getMessage()
            ]);

            return response()->json([
                'success' => false,
                'message' => 'Failed to submit KYC verification',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Upload document
     */
    public function uploadDocument(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'document_type' => 'required|string',
            'documents' => 'required|array|min:1',
            'documents.*' => 'required|file|mimes:jpeg,png,jpg,pdf|max:10240' // 10MB max
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        $user = $request->user();
        $documentType = $request->get('document_type');
        $files = $request->file('documents');

        try {
            $uploadedDocuments = [];

            foreach ($files as $file) {
                // Generate unique filename
                $filename = time() . '_' . $user->id . '_' . $file->getClientOriginalName();
                
                // Store file
                $path = $file->storeAs('kyc-documents', $filename, 's3');
                
                // Create document record
                $document = KYCDocument::create([
                    'user_id' => $user->id,
                    'type' => $documentType,
                    'file_url' => $path,
                    'file_name' => $file->getClientOriginalName(),
                    'file_size' => $file->getSize(),
                    'status' => 'pending',
                    'uploaded_at' => now()
                ]);

                $uploadedDocuments[] = $document;
            }

            Log::info('Documents uploaded', [
                'user_id' => $user->id,
                'document_type' => $documentType,
                'count' => count($uploadedDocuments)
            ]);

            return response()->json([
                'success' => true,
                'message' => 'Documents uploaded successfully',
                'data' => $uploadedDocuments
            ]);

        } catch (\Exception $e) {
            Log::error('Failed to upload documents', [
                'user_id' => $user->id,
                'error' => $e->getMessage()
            ]);

            return response()->json([
                'success' => false,
                'message' => 'Failed to upload documents',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Get KYC requirements
     */
    public function getRequirements(Request $request): JsonResponse
    {
        $requirements = [
            [
                'type' => 'individual',
                'required' => true,
                'description' => 'Basic identity verification for individual users',
                'documents' => ['national_id', 'passport'],
                'age_requirement' => null
            ],
            [
                'type' => 'staker',
                'required' => true,
                'description' => 'Verification required for staking and high-value transactions',
                'documents' => ['national_id', 'passport', 'utility_bill'],
                'age_requirement' => 18
            ],
            [
                'type' => 'seller',
                'required' => true,
                'description' => 'Verification required for selling coins and marketplace activities',
                'documents' => ['national_id', 'passport', 'bank_statement', 'utility_bill'],
                'age_requirement' => 18,
                'income_requirement' => 'minimum_income'
            ],
            [
                'type' => 'business',
                'required' => false,
                'description' => 'Business verification for corporate accounts',
                'documents' => ['business_license', 'tax_certificate', 'bank_statement'],
                'age_requirement' => null
            ]
        ];

        return response()->json([
            'success' => true,
            'data' => $requirements
        ]);
    }

    /**
     * Get KYC statistics
     */
    public function getStats(Request $request): JsonResponse
    {
        $user = $request->user();
        
        $stats = [
            'total_verifications' => KYCVerification::count(),
            'pending_verifications' => KYCVerification::where('status', 'pending')->count(),
            'approved_verifications' => KYCVerification::where('status', 'approved')->count(),
            'rejected_verifications' => KYCVerification::where('status', 'rejected')->count(),
            'user_verification_status' => KYCVerification::where('user_id', $user->id)->value('status'),
            'user_can_stake' => $this->canUserStake($user),
            'user_can_sell' => $this->canUserSell($user),
            'verification_expiry' => KYCVerification::where('user_id', $user->id)->value('expiry_date')
        ];

        return response()->json([
            'success' => true,
            'data' => $stats
        ]);
    }

    /**
     * Admin: Approve KYC verification
     */
    public function approve(Request $request, string $id): JsonResponse
    {
        $verification = KYCVerification::findOrFail($id);
        
        // Check if user is admin
        if (!$request->user()->hasRole('admin')) {
            return response()->json([
                'success' => false,
                'message' => 'Unauthorized'
            ], 403);
        }

        try {
            DB::beginTransaction();

            $verification->update([
                'status' => 'approved',
                'admin_notes' => $request->get('admin_notes'),
                'updated_at' => now()
            ]);

            // Update document statuses
            $verification->documents()->update([
                'status' => 'approved',
                'verified_at' => now()
            ]);

            // Update user verification status
            $verification->user->update([
                'kyc_verified' => true,
                'kyc_verified_at' => now()
            ]);

            // Notify user
            $this->notificationService->notifyUser($verification->user, 'kyc_approved', [
                'verification_id' => $verification->id,
                'type' => $verification->type
            ]);

            DB::commit();

            Log::info('KYC verification approved', [
                'verification_id' => $verification->id,
                'user_id' => $verification->user_id,
                'admin_id' => $request->user()->id
            ]);

            return response()->json([
                'success' => true,
                'message' => 'KYC verification approved successfully'
            ]);

        } catch (\Exception $e) {
            DB::rollBack();
            
            Log::error('Failed to approve KYC verification', [
                'verification_id' => $verification->id,
                'error' => $e->getMessage()
            ]);

            return response()->json([
                'success' => false,
                'message' => 'Failed to approve KYC verification',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Admin: Reject KYC verification
     */
    public function reject(Request $request, string $id): JsonResponse
    {
        $verification = KYCVerification::findOrFail($id);
        
        // Check if user is admin
        if (!$request->user()->hasRole('admin')) {
            return response()->json([
                'success' => false,
                'message' => 'Unauthorized'
            ], 403);
        }

        $validator = Validator::make($request->all(), [
            'rejection_reason' => 'required|string|max:1000'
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

            $verification->update([
                'status' => 'rejected',
                'rejection_reason' => $request->get('rejection_reason'),
                'admin_notes' => $request->get('admin_notes'),
                'updated_at' => now()
            ]);

            // Update document statuses
            $verification->documents()->update([
                'status' => 'rejected',
                'rejection_reason' => $request->get('rejection_reason')
            ]);

            // Notify user
            $this->notificationService->notifyUser($verification->user, 'kyc_rejected', [
                'verification_id' => $verification->id,
                'rejection_reason' => $request->get('rejection_reason')
            ]);

            DB::commit();

            Log::info('KYC verification rejected', [
                'verification_id' => $verification->id,
                'user_id' => $verification->user_id,
                'admin_id' => $request->user()->id,
                'rejection_reason' => $request->get('rejection_reason')
            ]);

            return response()->json([
                'success' => true,
                'message' => 'KYC verification rejected successfully'
            ]);

        } catch (\Exception $e) {
            DB::rollBack();
            
            Log::error('Failed to reject KYC verification', [
                'verification_id' => $verification->id,
                'error' => $e->getMessage()
            ]);

            return response()->json([
                'success' => false,
                'message' => 'Failed to reject KYC verification',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Admin: Get all KYC verifications
     */
    public function getAll(Request $request): JsonResponse
    {
        // Check if user is admin
        if (!$request->user()->hasRole('admin')) {
            return response()->json([
                'success' => false,
                'message' => 'Unauthorized'
            ], 403);
        }

        $query = KYCVerification::with(['user', 'documents']);

        // Filter by status
        if ($request->has('status')) {
            $query->where('status', $request->get('status'));
        }

        // Filter by type
        if ($request->has('type')) {
            $query->where('type', $request->get('type'));
        }

        // Sort by created date
        $query->orderBy('created_at', 'desc');

        $verifications = $query->paginate(20);

        return response()->json([
            'success' => true,
            'data' => $verifications
        ]);
    }

    /**
     * Check if user can stake
     */
    private function canUserStake(User $user): bool
    {
        $verification = KYCVerification::where('user_id', $user->id)
            ->where('status', 'approved')
            ->first();

        if (!$verification) {
            return false;
        }

        // Check age requirement
        $age = Carbon::parse($verification->personal_info['date_of_birth'])->age;
        return $age >= 18;
    }

    /**
     * Check if user can sell
     */
    private function canUserSell(User $user): bool
    {
        $verification = KYCVerification::where('user_id', $user->id)
            ->where('status', 'approved')
            ->whereIn('type', ['seller', 'business'])
            ->first();

        return $verification !== null;
    }

    /**
     * Notify admin for review
     */
    private function notifyAdminForReview(KYCVerification $verification): void
    {
        // Get admin users
        $admins = User::whereHas('roles', function($query) {
            $query->where('name', 'admin');
        })->get();

        foreach ($admins as $admin) {
            $this->notificationService->notifyUser($admin, 'kyc_submitted', [
                'verification_id' => $verification->id,
                'user_id' => $verification->user_id,
                'type' => $verification->type
            ]);
        }
    }
}
