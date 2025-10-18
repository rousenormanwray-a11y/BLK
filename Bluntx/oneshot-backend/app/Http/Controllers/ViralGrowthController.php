<?php

namespace App\Http\Controllers;

use App\Models\Referral;
use App\Models\ReferralReward;
use App\Models\User;
use App\Models\CrewBattle;
use App\Models\CrewBattleParticipant;
use App\Models\FeedPost;
use App\Services\GamificationService;
use App\Services\NotificationService;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;

class ViralGrowthController extends Controller
{
    protected GamificationService $gamificationService;
    protected NotificationService $notificationService;

    public function __construct(
        GamificationService $gamificationService,
        NotificationService $notificationService
    ) {
        $this->gamificationService = $gamificationService;
        $this->notificationService = $notificationService;
    }

    /**
     * Get referral stats for user
     */
    public function getReferralStats(Request $request): JsonResponse
    {
        $user = $request->user();
        
        $stats = [
            'total_invites' => Referral::byReferrer($user)->count(),
            'successful_invites' => Referral::byReferrer($user)->where('status', '!=', Referral::STATUS_PENDING)->count(),
            'pending_invites' => Referral::byReferrer($user)->pending()->count(),
            'total_rewards_earned' => ReferralReward::byUser($user)->claimed()->sum('amount'),
            'referral_code' => $user->referral_code ?? Referral::generateReferralCode($user),
            'referral_link' => $this->generateReferralLink($user),
            'qr_code_url' => $this->generateQRCode($user)
        ];

        // Update user's referral code if not set
        if (!$user->referral_code) {
            $user->update(['referral_code' => $stats['referral_code']]);
        }

        return response()->json([
            'success' => true,
            'data' => $stats
        ]);
    }

    /**
     * Get invited friends list
     */
    public function getInvitedFriends(Request $request): JsonResponse
    {
        $user = $request->user();
        
        $friends = Referral::byReferrer($user)
            ->with(['referred:id,nickname,email,phone,avatar,created_at'])
            ->get()
            ->map(function ($referral) {
                return [
                    'id' => $referral->id,
                    'nickname' => $referral->referred->nickname ?? 'Unknown',
                    'email' => $referral->referred->email,
                    'phone' => $referral->referred->phone,
                    'status' => $referral->status,
                    'invited_at' => $referral->created_at->toISOString(),
                    'registered_at' => $referral->registered_at?->toISOString(),
                    'reward_earned' => $referral->reward_claimed
                ];
            });

        return response()->json([
            'success' => true,
            'data' => [
                'friends' => $friends
            ]
        ]);
    }

    /**
     * Get invite rewards
     */
    public function getInviteRewards(Request $request): JsonResponse
    {
        $user = $request->user();
        
        $rewards = ReferralReward::byUser($user)
            ->orderBy('earned_at', 'desc')
            ->get()
            ->map(function ($reward) {
                return [
                    'id' => $reward->id,
                    'type' => $reward->type,
                    'amount' => $reward->amount,
                    'description' => $reward->type_display_name,
                    'earned_at' => $reward->earned_at->toISOString(),
                    'status' => $reward->status
                ];
            });

        return response()->json([
            'success' => true,
            'data' => [
                'rewards' => $rewards
            ]
        ]);
    }

    /**
     * Send invites to friends
     */
    public function sendInvites(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'emails' => 'nullable|array',
            'emails.*' => 'email',
            'phones' => 'nullable|array',
            'phones.*' => 'string',
            'message' => 'required|string|max:500'
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        $user = $request->user();
        $emails = $request->get('emails', []);
        $phones = $request->get('phones', []);
        $message = $request->get('message');
        $sentCount = 0;

        DB::beginTransaction();
        try {
            // Send email invites
            foreach ($emails as $email) {
                if ($this->sendEmailInvite($user, $email, $message)) {
                    $sentCount++;
                }
            }

            // Send SMS invites
            foreach ($phones as $phone) {
                if ($this->sendSMSInvite($user, $phone, $message)) {
                    $sentCount++;
                }
            }

            // Award XP for inviting friends
            $this->gamificationService->addXP($user, $sentCount * 5, 'friends_invited');

            DB::commit();

            return response()->json([
                'success' => true,
                'message' => 'Invites sent successfully',
                'data' => [
                    'sent_count' => $sentCount
                ]
            ]);

        } catch (\Exception $e) {
            DB::rollBack();
            Log::error('Error sending invites: ' . $e->getMessage());
            
            return response()->json([
                'success' => false,
                'message' => 'Failed to send invites'
            ], 500);
        }
    }

    /**
     * Share win to social platforms
     */
    public function shareWin(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'win_id' => 'required|exists:challenges,id',
            'message' => 'required|string|max:500',
            'platforms' => 'required|array',
            'platforms.*' => 'in:oneshot,whatsapp,facebook,twitter,instagram,copy_link',
            'media' => 'nullable|file|mimes:jpg,jpeg,png,mp4,mov|max:10240',
            'media_type' => 'nullable|in:photo,video'
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        $user = $request->user();
        $winId = $request->get('win_id');
        $message = $request->get('message');
        $platforms = $request->get('platforms');
        $media = $request->file('media');
        $mediaType = $request->get('media_type');

        DB::beginTransaction();
        try {
            // Create share post for OneShot feed
            if (in_array('oneshot', $platforms)) {
                $this->createWinSharePost($user, $winId, $message, $media, $mediaType);
            }

            // Share to external platforms
            $sharedPlatforms = [];
            foreach ($platforms as $platform) {
                if ($platform !== 'oneshot') {
                    if ($this->shareToExternalPlatform($user, $platform, $message, $media)) {
                        $sharedPlatforms[] = $platform;
                    }
                }
            }

            // Award XP for sharing
            $this->gamificationService->addXP($user, 10, 'win_shared');

            DB::commit();

            return response()->json([
                'success' => true,
                'message' => 'Win shared successfully',
                'data' => [
                    'shared_platforms' => $sharedPlatforms
                ]
            ]);

        } catch (\Exception $e) {
            DB::rollBack();
            Log::error('Error sharing win: ' . $e->getMessage());
            
            return response()->json([
                'success' => false,
                'message' => 'Failed to share win'
            ], 500);
        }
    }

    /**
     * Get crew battles
     */
    public function getCrewBattles(Request $request): JsonResponse
    {
        $status = $request->get('status', 'upcoming');
        $user = $request->user();

        $battles = CrewBattle::where('status', $status)
            ->with([
                'venue:id,name,address,city',
                'creator:id,nickname,avatar',
                'crews' => function ($query) {
                    $query->withPivot(['registration_date', 'wins', 'losses', 'points', 'rank']);
                },
                'winner:id,name'
            ])
            ->orderBy('start_date', 'asc')
            ->get()
            ->map(function ($battle) use ($user) {
                $participatingCrews = $battle->crews->map(function ($crew) {
                    return [
                        'crewId' => $crew->id,
                        'crewName' => $crew->name,
                        'crewAvatar' => $crew->avatar,
                        'members' => $crew->members_count,
                        'wins' => $crew->pivot->wins,
                        'losses' => $crew->pivot->losses,
                        'points' => $crew->pivot->points,
                        'rank' => $crew->pivot->rank,
                        'isRegistered' => true,
                        'registrationDate' => $crew->pivot->registration_date
                    ];
                });

                return [
                    'id' => $battle->id,
                    'title' => $battle->title,
                    'description' => $battle->description,
                    'status' => $battle->status,
                    'startDate' => $battle->start_date->toISOString(),
                    'endDate' => $battle->end_date->toISOString(),
                    'venue' => [
                        'id' => $battle->venue->id,
                        'name' => $battle->venue->name,
                        'address' => $battle->venue->address,
                        'city' => $battle->venue->city
                    ],
                    'prizePool' => $battle->prize_pool,
                    'entryFee' => $battle->entry_fee,
                    'maxCrews' => $battle->max_crews,
                    'currentCrews' => $battle->current_crews,
                    'gameType' => $battle->game_type,
                    'format' => $battle->format,
                    'rules' => $battle->rules,
                    'participatingCrews' => $participatingCrews,
                    'winner' => $battle->winner ? [
                        'crewId' => $battle->winner->id,
                        'crewName' => $battle->winner->name,
                        'prize' => $battle->winner_prize
                    ] : null,
                    'createdBy' => [
                        'id' => $battle->creator->id,
                        'nickname' => $battle->creator->nickname,
                        'avatar' => $battle->creator->avatar
                    ]
                ];
            });

        return response()->json([
            'success' => true,
            'data' => [
                'battles' => $battles
            ]
        ]);
    }

    /**
     * Get crew battle stats
     */
    public function getCrewBattleStats(Request $request): JsonResponse
    {
        $user = $request->user();
        $userCrew = $user->crew;

        if (!$userCrew) {
            return response()->json([
                'success' => true,
                'data' => [
                    'totalBattles' => 0,
                    'battlesWon' => 0,
                    'battlesLost' => 0,
                    'totalPrizeMoney' => 0,
                    'currentRank' => 0,
                    'winRate' => 0
                ]
            ]);
        }

        $stats = [
            'totalBattles' => CrewBattleParticipant::where('crew_id', $userCrew->id)->count(),
            'battlesWon' => CrewBattleParticipant::where('crew_id', $userCrew->id)
                ->whereHas('battle', function ($query) {
                    $query->where('winner_crew_id', $userCrew->id);
                })->count(),
            'battlesLost' => CrewBattleParticipant::where('crew_id', $userCrew->id)
                ->whereHas('battle', function ($query) use ($userCrew) {
                    $query->where('status', CrewBattle::STATUS_COMPLETED)
                          ->where('winner_crew_id', '!=', $userCrew->id);
                })->count(),
            'totalPrizeMoney' => $userCrew->total_earnings ?? 0,
            'currentRank' => $userCrew->rank ?? 0,
            'winRate' => 0
        ];

        if ($stats['totalBattles'] > 0) {
            $stats['winRate'] = round(($stats['battlesWon'] / $stats['totalBattles']) * 100, 1);
        }

        return response()->json([
            'success' => true,
            'data' => $stats
        ]);
    }

    /**
     * Register crew for battle
     */
    public function registerForBattle(Request $request, int $battleId): JsonResponse
    {
        $user = $request->user();
        $userCrew = $user->crew;

        if (!$userCrew) {
            return response()->json([
                'success' => false,
                'message' => 'You must be a member of a crew to register for battles'
            ], 400);
        }

        $battle = CrewBattle::findOrFail($battleId);

        if (!$battle->isOpenForRegistration()) {
            return response()->json([
                'success' => false,
                'message' => 'Battle is not open for registration'
            ], 400);
        }

        if ($battle->isCrewRegistered($userCrew)) {
            return response()->json([
                'success' => false,
                'message' => 'Your crew is already registered for this battle'
            ], 400);
        }

        // Check if crew has enough coins for entry fee
        if ($userCrew->wallet->balance < $battle->entry_fee) {
            return response()->json([
                'success' => false,
                'message' => 'Insufficient funds for entry fee'
            ], 400);
        }

        DB::beginTransaction();
        try {
            // Deduct entry fee
            $userCrew->wallet->decrement('balance', $battle->entry_fee);

            // Register crew
            $battle->registerCrew($userCrew);

            // Award XP for participation
            $this->gamificationService->addXP($user, 20, 'crew_battle_registered');

            DB::commit();

            return response()->json([
                'success' => true,
                'message' => 'Successfully registered for crew battle'
            ]);

        } catch (\Exception $e) {
            DB::rollBack();
            Log::error('Error registering for battle: ' . $e->getMessage());
            
            return response()->json([
                'success' => false,
                'message' => 'Failed to register for battle'
            ], 500);
        }
    }

    /**
     * Unregister crew from battle
     */
    public function unregisterFromBattle(Request $request, int $battleId): JsonResponse
    {
        $user = $request->user();
        $userCrew = $user->crew;

        if (!$userCrew) {
            return response()->json([
                'success' => false,
                'message' => 'You must be a member of a crew to unregister from battles'
            ], 400);
        }

        $battle = CrewBattle::findOrFail($battleId);

        if (!$battle->isCrewRegistered($userCrew)) {
            return response()->json([
                'success' => false,
                'message' => 'Your crew is not registered for this battle'
            ], 400);
        }

        if ($battle->status !== CrewBattle::STATUS_UPCOMING) {
            return response()->json([
                'success' => false,
                'message' => 'Cannot unregister from active or completed battles'
            ], 400);
        }

        DB::beginTransaction();
        try {
            // Refund entry fee
            $userCrew->wallet->increment('balance', $battle->entry_fee);

            // Unregister crew
            $battle->unregisterCrew($userCrew);

            DB::commit();

            return response()->json([
                'success' => true,
                'message' => 'Successfully unregistered from crew battle'
            ]);

        } catch (\Exception $e) {
            DB::rollBack();
            Log::error('Error unregistering from battle: ' . $e->getMessage());
            
            return response()->json([
                'success' => false,
                'message' => 'Failed to unregister from battle'
            ], 500);
        }
    }

    /**
     * Generate referral link
     */
    private function generateReferralLink(User $user): string
    {
        $baseUrl = config('app.frontend_url', 'https://oneshot.ng');
        $referralCode = $user->referral_code ?? Referral::generateReferralCode($user);
        
        return "{$baseUrl}/invite/{$referralCode}";
    }

    /**
     * Generate QR code for referral
     */
    private function generateQRCode(User $user): string
    {
        $referralLink = $this->generateReferralLink($user);
        
        // Generate QR code using a QR code service
        // This would typically use a service like Google Charts API or a QR code library
        $qrCodeUrl = "https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=" . urlencode($referralLink);
        
        return $qrCodeUrl;
    }

    /**
     * Send email invite
     */
    private function sendEmailInvite(User $user, string $email, string $message): bool
    {
        try {
            // Send email using Laravel's mail system
            // This would typically use a mail service like Mailgun, SendGrid, etc.
            
            // For now, just log the invite
            Log::info("Email invite sent to {$email} by user {$user->id}");
            
            return true;
        } catch (\Exception $e) {
            Log::error("Failed to send email invite to {$email}: " . $e->getMessage());
            return false;
        }
    }

    /**
     * Send SMS invite
     */
    private function sendSMSInvite(User $user, string $phone, string $message): bool
    {
        try {
            // Send SMS using a service like Twilio, Africa's Talking, etc.
            
            // For now, just log the invite
            Log::info("SMS invite sent to {$phone} by user {$user->id}");
            
            return true;
        } catch (\Exception $e) {
            Log::error("Failed to send SMS invite to {$phone}: " . $e->getMessage());
            return false;
        }
    }

    /**
     * Create win share post
     */
    private function createWinSharePost(User $user, int $winId, string $message, $media, string $mediaType): void
    {
        $mediaUrl = null;
        if ($media) {
            // Upload media to S3 or local storage
            $mediaUrl = $media->store('win-shares', 's3');
        }

        FeedPost::create([
            'user_id' => $user->id,
            'type' => 'win',
            'content' => [
                'text' => $message,
                'emoji' => '🏆'
            ],
            'media_url' => $mediaUrl,
            'media_type' => $mediaType,
            'challenge_id' => $winId,
            'is_public' => true,
            'status' => FeedPost::STATUS_PUBLISHED,
            'published_at' => now()
        ]);
    }

    /**
     * Share to external platform
     */
    private function shareToExternalPlatform(User $user, string $platform, string $message, $media): bool
    {
        try {
            // Implement sharing to external platforms
            // This would typically use platform-specific APIs
            
            Log::info("Shared to {$platform} by user {$user->id}");
            
            return true;
        } catch (\Exception $e) {
            Log::error("Failed to share to {$platform}: " . $e->getMessage());
            return false;
        }
    }
}
