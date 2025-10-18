<?php

namespace App\Http\Controllers;

use App\Models\QRCode;
use App\Models\QRScan;
use App\Models\User;
use App\Services\GamificationService;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class QRBonusController extends Controller
{
    protected GamificationService $gamificationService;

    public function __construct(GamificationService $gamificationService)
    {
        $this->gamificationService = $gamificationService;
    }

    public function getAvailableQRCodes(Request $request): JsonResponse
    {
        $user = $request->user();
        $type = $request->get('type');
        $venueId = $request->get('venue_id');
        $limit = $request->get('limit', 20);

        $query = QRCode::active()->available();

        if ($type) {
            $query->byType($type);
        }

        if ($venueId) {
            $query->byVenue($venueId);
        }

        $qrCodes = $query->with(['venue', 'creator'])
            ->orderBy('created_at', 'desc')
            ->limit($limit)
            ->get()
            ->filter(function ($qrCode) use ($user) {
                return $qrCode->canBeScannedBy($user);
            })
            ->map(function ($qrCode) {
                return [
                    'id' => $qrCode->id,
                    'code' => $qrCode->code,
                    'type' => $qrCode->type,
                    'title' => $qrCode->title,
                    'description' => $qrCode->description,
                    'reward_description' => $qrCode->getRewardDescription(),
                    'venue' => $qrCode->venue ? [
                        'id' => $qrCode->venue->id,
                        'name' => $qrCode->venue->name,
                        'address' => $qrCode->venue->address,
                    ] : null,
                    'expires_at' => $qrCode->expires_at,
                    'is_single_use' => $qrCode->is_single_use,
                    'max_uses' => $qrCode->max_uses,
                    'current_uses' => $qrCode->current_uses,
                    'created_at' => $qrCode->created_at,
                ];
            });

        return response()->json([
            'success' => true,
            'data' => $qrCodes->values()
        ]);
    }

    public function scanQRCode(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'qr_code' => 'required|string|exists:qr_codes,code',
            'location_lat' => 'nullable|numeric|between:-90,90',
            'location_lng' => 'nullable|numeric|between:-180,180',
            'location_address' => 'nullable|string|max:500',
            'device_info' => 'nullable|array',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        $user = $request->user();
        $qrCode = QRCode::where('code', $request->qr_code)->first();

        // Check if QR code can be scanned
        if (!$qrCode->canBeScannedBy($user)) {
            if (!$qrCode->isAvailable()) {
                return response()->json([
                    'success' => false,
                    'message' => 'QR code is no longer available'
                ], 400);
            }

            if ($qrCode->is_single_use && $qrCode->scans()->where('user_id', $user->id)->exists()) {
                return response()->json([
                    'success' => false,
                    'message' => 'You have already scanned this QR code'
                ], 400);
            }
        }

        // Check for recent scans to prevent spam
        $recentScans = QRScan::where('user_id', $user->id)
            ->where('scanned_at', '>=', now()->subMinutes(5))
            ->count();

        if ($recentScans >= 3) {
            return response()->json([
                'success' => false,
                'message' => 'Too many scans in a short time. Please wait before scanning again.'
            ], 429);
        }

        DB::transaction(function () use ($user, $qrCode, $request) {
            // Create scan record
            $scan = QRScan::create([
                'user_id' => $user->id,
                'qr_code_id' => $qrCode->id,
                'scanned_at' => now(),
                'location_lat' => $request->location_lat,
                'location_lng' => $request->location_lng,
                'location_address' => $request->location_address,
                'device_info' => $request->device_info,
                'ip_address' => $request->ip(),
                'is_valid' => true,
            ]);

            // Validate location if venue is specified
            if ($qrCode->venue && $request->location_lat && $request->location_lng) {
                $distance = $scan->getDistanceFromVenue();
                if ($distance && $distance > 0.1) { // 100 meters radius
                    $scan->markAsInvalid('Scanned outside venue radius');
                    return;
                }
            }

            // Increment QR code usage
            $qrCode->incrementUses();

            // Award reward
            $this->awardReward($user, $qrCode, $scan);
        });

        $qrCode->refresh();

        return response()->json([
            'success' => true,
            'message' => 'QR code scanned successfully!',
            'data' => [
                'qr_code' => [
                    'id' => $qrCode->id,
                    'title' => $qrCode->title,
                    'description' => $qrCode->description,
                    'reward_description' => $qrCode->getRewardDescription(),
                ],
                'reward_claimed' => true,
                'remaining_uses' => $qrCode->max_uses ? $qrCode->max_uses - $qrCode->current_uses : null,
            ]
        ]);
    }

    public function getUserScans(Request $request): JsonResponse
    {
        $user = $request->user();
        $limit = $request->get('limit', 20);
        $offset = $request->get('offset', 0);

        $scans = QRScan::byUser($user)
            ->with(['qrCode.venue'])
            ->orderBy('scanned_at', 'desc')
            ->limit($limit)
            ->offset($offset)
            ->get()
            ->map(function ($scan) {
                return [
                    'id' => $scan->id,
                    'qr_code' => [
                        'id' => $scan->qrCode->id,
                        'title' => $scan->qrCode->title,
                        'type' => $scan->qrCode->type,
                        'reward_description' => $scan->qrCode->getRewardDescription(),
                        'venue' => $scan->qrCode->venue ? [
                            'id' => $scan->qrCode->venue->id,
                            'name' => $scan->qrCode->venue->name,
                        ] : null,
                    ],
                    'scanned_at' => $scan->scanned_at,
                    'location_address' => $scan->location_address,
                    'reward_claimed' => $scan->reward_claimed,
                    'is_valid' => $scan->is_valid,
                    'validation_notes' => $scan->validation_notes,
                ];
            });

        return response()->json([
            'success' => true,
            'data' => [
                'scans' => $scans,
                'pagination' => [
                    'limit' => $limit,
                    'offset' => $offset,
                    'has_more' => $scans->count() === $limit,
                ]
            ]
        ]);
    }

    public function getQRCodeStats(Request $request, int $qrCodeId): JsonResponse
    {
        $qrCode = QRCode::with(['venue', 'creator'])->findOrFail($qrCodeId);

        $stats = [
            'total_scans' => $qrCode->scans()->count(),
            'valid_scans' => $qrCode->scans()->valid()->count(),
            'invalid_scans' => $qrCode->scans()->invalid()->count(),
            'unique_users' => $qrCode->scans()->distinct('user_id')->count(),
            'recent_scans' => $qrCode->scans()->recent(7)->count(),
            'completion_rate' => $qrCode->max_uses ? round(($qrCode->current_uses / $qrCode->max_uses) * 100, 2) : null,
        ];

        return response()->json([
            'success' => true,
            'data' => [
                'qr_code' => [
                    'id' => $qrCode->id,
                    'title' => $qrCode->title,
                    'type' => $qrCode->type,
                    'reward_description' => $qrCode->getRewardDescription(),
                    'venue' => $qrCode->venue ? [
                        'id' => $qrCode->venue->id,
                        'name' => $qrCode->venue->name,
                    ] : null,
                    'is_active' => $qrCode->is_active,
                    'expires_at' => $qrCode->expires_at,
                    'max_uses' => $qrCode->max_uses,
                    'current_uses' => $qrCode->current_uses,
                ],
                'stats' => $stats
            ]
        ]);
    }

    public function createQRCode(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'type' => 'required|in:bonus,promotion,event,achievement,special',
            'title' => 'required|string|max:255',
            'description' => 'nullable|string|max:1000',
            'reward_type' => 'required|in:xp,points,cash,item,discount,badge',
            'reward_value' => 'required|integer|min:1',
            'reward_data' => 'nullable|array',
            'venue_id' => 'nullable|exists:venues,id',
            'expires_at' => 'nullable|date|after:now',
            'max_uses' => 'nullable|integer|min:1',
            'is_single_use' => 'boolean',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        $user = $request->user();

        // Check if user has permission to create QR codes
        if (!$user->is_admin && !$user->is_agent) {
            return response()->json([
                'success' => false,
                'message' => 'Insufficient permissions to create QR codes'
            ], 403);
        }

        $qrCode = QRCode::create([
            'code' => 'QR-' . strtoupper(Str::random(12)),
            'type' => $request->type,
            'title' => $request->title,
            'description' => $request->description,
            'reward_type' => $request->reward_type,
            'reward_value' => $request->reward_value,
            'reward_data' => $request->reward_data,
            'venue_id' => $request->venue_id,
            'expires_at' => $request->expires_at,
            'max_uses' => $request->max_uses,
            'is_single_use' => $request->boolean('is_single_use', false),
            'created_by' => $user->id,
        ]);

        return response()->json([
            'success' => true,
            'message' => 'QR code created successfully',
            'data' => [
                'qr_code' => [
                    'id' => $qrCode->id,
                    'code' => $qrCode->code,
                    'title' => $qrCode->title,
                    'type' => $qrCode->type,
                    'reward_description' => $qrCode->getRewardDescription(),
                    'expires_at' => $qrCode->expires_at,
                    'max_uses' => $qrCode->max_uses,
                    'is_single_use' => $qrCode->is_single_use,
                ]
            ]
        ]);
    }

    public function getQRCodeData(Request $request, string $qrCode): JsonResponse
    {
        $qrCodeModel = QRCode::where('code', $qrCode)->active()->first();

        if (!$qrCodeModel) {
            return response()->json([
                'success' => false,
                'message' => 'QR code not found or inactive'
            ], 404);
        }

        return response()->json([
            'success' => true,
            'data' => $qrCodeModel->generateQRData()
        ]);
    }

    private function awardReward(User $user, QRCode $qrCode, QRScan $scan): void
    {
        $rewardData = [];

        switch ($qrCode->reward_type) {
            case QRCode::REWARD_TYPE_XP:
                $this->gamificationService->addXP($user, $qrCode->reward_value, "qr_scan:{$qrCode->title}");
                $rewardData = ['xp_awarded' => $qrCode->reward_value];
                break;

            case QRCode::REWARD_TYPE_POINTS:
                // Add points to user wallet (this would integrate with wallet system)
                $rewardData = ['points_awarded' => $qrCode->reward_value];
                break;

            case QRCode::REWARD_TYPE_CASH:
                // Add cash to user wallet (this would integrate with wallet system)
                $rewardData = ['cash_awarded' => $qrCode->reward_value];
                break;

            case QRCode::REWARD_TYPE_ITEM:
                // Award item (this would integrate with inventory system)
                $rewardData = ['item_awarded' => $qrCode->reward_data];
                break;

            case QRCode::REWARD_TYPE_DISCOUNT:
                // Create discount coupon (this would integrate with shop system)
                $rewardData = ['discount_awarded' => $qrCode->reward_value];
                break;

            case QRCode::REWARD_TYPE_BADGE:
                // Award badge (this would integrate with gamification system)
                $this->gamificationService->checkAchievements($user, 'qr_badge', 1);
                $rewardData = ['badge_awarded' => $qrCode->reward_data];
                break;
        }

        $scan->claimReward($rewardData);
    }
}