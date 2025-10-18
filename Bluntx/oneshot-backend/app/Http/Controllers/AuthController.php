<?php

namespace App\Http\Controllers;

use App\Models\User;
use App\Models\OTP;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Str;

class AuthController extends Controller
{
    /**
     * Send OTP to phone number
     */
    public function sendOTP(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'phone' => 'required|string|regex:/^0[789][01]\d{8}$/',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Invalid phone number format',
                'errors' => $validator->errors()
            ], 422);
        }

        $phone = $request->phone;
        
        // Generate OTP (in production, send via SMS)
        $otp = str_pad(random_int(100000, 999999), 6, '0', STR_PAD_LEFT);
        
        // Clean up expired OTPs
        OTP::cleanupExpired();
        
        // Store OTP in database
        OTP::create([
            'phone' => $phone,
            'code' => $otp,
            'expires_at' => now()->addMinutes(5),
            'is_used' => false
        ]);
        
        return response()->json([
            'success' => true,
            'message' => 'OTP sent successfully',
            'data' => [
                'phone' => $phone,
                'otp' => $otp // Remove in production
            ]
        ]);
    }

    /**
     * Verify OTP and login/register user
     */
    public function verifyOTP(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'phone' => 'required|string|regex:/^0[789][01]\d{8}$/',
            'otp' => 'required|string|size:6',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Invalid input',
                'errors' => $validator->errors()
            ], 422);
        }

        $phone = $request->phone;
        $otp = $request->otp;
        
        // Verify OTP
        $storedOTP = OTP::where('phone', $phone)
            ->where('code', $otp)
            ->valid()
            ->first();
        
        if (!$storedOTP) {
            return response()->json([
                'success' => false,
                'message' => 'Invalid or expired OTP'
            ], 401);
        }

        // Find or create user
        $user = User::where('phone', $phone)->first();
        
        if (!$user) {
            $user = User::create([
                'phone' => $phone,
                'nickname' => 'Player' . substr($phone, -4),
                'avatar' => '🎯',
                'skill_level' => 'beginner',
                'is_test_account' => false,
                'is_verified' => true,
            ]);
            
            // Create user profile
            $user->profile()->create([
                'bio' => 'Ready to dominate the tables!',
                'xp' => 0,
                'level' => 1,
                'total_games' => 0,
                'wins' => 0,
                'losses' => 0,
            ]);
            
            // Create wallet
            $user->wallet()->create([
                'cash_balance' => 0.00,
                'points_balance' => 100, // Welcome bonus
            ]);
        }

        // Mark OTP as used
        $storedOTP->markAsUsed();
        
        // Generate token
        $token = $user->createToken('auth_token')->plainTextToken;
        
        return response()->json([
            'success' => true,
            'message' => 'Login successful',
            'data' => [
                'user' => $user->load(['profile', 'wallet']),
                'token' => $token
            ]
        ]);
    }

    /**
     * Get user profile
     */
    public function profile(Request $request): JsonResponse
    {
        $user = $request->user()->load(['profile', 'wallet']);
        
        return response()->json([
            'success' => true,
            'data' => $user
        ]);
    }

    /**
     * Update user profile
     */
    public function updateProfile(Request $request): JsonResponse
    {
        $user = $request->user();
        $userRole = $user->role ?? 'user';
        
        // Base validation rules
        $rules = [
            'nickname' => 'sometimes|string|max:50|unique:users,nickname,' . $user->id,
            'email' => 'sometimes|email|max:255|unique:users,email,' . $user->id,
            'avatar' => 'sometimes|string|max:10',
            'bio' => 'sometimes|string|max:500',
        ];

        // Role-specific validation rules
        switch ($userRole) {
            case 'user':
                $rules = array_merge($rules, [
                    'skill_level' => 'sometimes|string|in:beginner,intermediate,advanced,expert,professional',
                    'preferred_venue' => 'sometimes|string|max:255',
                ]);
                break;
            case 'agent':
                $rules = array_merge($rules, [
                    'commission_rate' => 'sometimes|numeric|min:0|max:100',
                    'max_booking_hours' => 'sometimes|integer|min:1|max:24',
                ]);
                break;
            case 'attendant':
                $rules = array_merge($rules, [
                    'venue_access' => 'sometimes|array',
                    'venue_access.*' => 'string|max:255',
                ]);
                break;
            case 'admin':
                $rules = array_merge($rules, [
                    'admin_permissions' => 'sometimes|array',
                    'admin_permissions.*' => 'string|in:user_management,venue_management,feature_management,content_management,analytics,system_settings',
                ]);
                break;
        }

        $validator = Validator::make($request->all(), $rules);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        // Update basic user fields
        $userFields = ['nickname', 'email', 'avatar'];
        $user->update($request->only($userFields));
        
        // Update profile fields
        $profileData = [];
        $profileFields = ['bio'];
        
        // Add role-specific fields to profile data
        switch ($userRole) {
            case 'user':
                $profileFields = array_merge($profileFields, ['skill_level', 'preferred_venue']);
                break;
            case 'agent':
                $profileFields = array_merge($profileFields, ['commission_rate', 'max_booking_hours']);
                break;
            case 'attendant':
                if ($request->has('venue_access')) {
                    $profileData['venue_access'] = json_encode($request->venue_access);
                }
                break;
            case 'admin':
                if ($request->has('admin_permissions')) {
                    $profileData['admin_permissions'] = json_encode($request->admin_permissions);
                }
                break;
        }
        
        // Add regular profile fields
        foreach ($profileFields as $field) {
            if ($request->has($field)) {
                $profileData[$field] = $request->$field;
            }
        }
        
        // Update or create profile
        if (!empty($profileData)) {
            $user->profile()->updateOrCreate(['user_id' => $user->id], $profileData);
        }
        
        return response()->json([
            'success' => true,
            'message' => 'Profile updated successfully',
            'data' => $user->load(['profile', 'wallet'])
        ]);
    }

    /**
     * Admin login (web form)
     */
    public function adminLogin(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'phone' => 'required|string|regex:/^0[789][01]\d{8}$/',
            'otp' => 'required|string|size:6',
        ]);

        if ($validator->fails()) {
            return redirect()->back()->withErrors($validator)->withInput();
        }

        $phone = $request->phone;
        $otp = $request->otp;
        
        // Verify OTP
        $storedOTP = OTP::where('phone', $phone)
            ->where('code', $otp)
            ->valid()
            ->first();
        
        if (!$storedOTP) {
            return redirect()->back()->withErrors(['otp' => 'Invalid or expired OTP'])->withInput();
        }

        // Find user
        $user = User::where('phone', $phone)->first();
        
        if (!$user || !$user->is_admin) {
            return redirect()->back()->withErrors(['phone' => 'Admin access required'])->withInput();
        }

        // Mark OTP as used
        $storedOTP->markAsUsed();
        
        // Generate token and store in session
        $token = $user->createToken('admin_token')->plainTextToken;
        session(['admin_token' => $token]);
        
        return redirect()->route('admin.dashboard');
    }

    /**
     * Logout user
     */
    public function logout(Request $request): JsonResponse
    {
        $request->user()->currentAccessToken()->delete();
        
        return response()->json([
            'success' => true,
            'message' => 'Logged out successfully'
        ]);
    }
}
