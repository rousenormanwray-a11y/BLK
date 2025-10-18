<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\PaymentController;
use App\Http\Controllers\WebSocketController;
use App\Http\Controllers\LocationController;
use App\Http\Controllers\ShotLabController;
use App\Http\Controllers\FeedController;
use App\Http\Controllers\ShopController;
use App\Http\Controllers\QRBonusController;
use App\Http\Controllers\NotificationController;
use App\Http\Controllers\ChallengeController;
use App\Http\Controllers\TournamentController;
use App\Http\Controllers\FriendshipController;
use App\Http\Controllers\WalletController;
use App\Http\Controllers\GamificationController;
use App\Http\Controllers\Admin\AdminDashboardController;
use App\Http\Controllers\Admin\AppSettingsController;
use App\Http\Controllers\Admin\ContentManagementController;
use App\Http\Controllers\Admin\FeatureManagementController;
use App\Http\Controllers\AnalyticsController;
use App\Http\Controllers\AppConfigController;
use App\Http\Controllers\BookingController;
use App\Http\Controllers\CelebrationController;
use App\Http\Controllers\CrewCompetitionController;
use App\Http\Controllers\CrewController;
use App\Http\Controllers\CrewInvitationController;
use App\Http\Controllers\CrewTournamentController;
use App\Http\Controllers\FeedbackController;
use App\Http\Controllers\FraudDetectionController;
use App\Http\Controllers\DisputeResolutionController;
use App\Http\Controllers\TransactionAuditController;
use App\Http\Controllers\PushNotificationController;
use App\Http\Controllers\SearchController;
use App\Http\Controllers\GeofencingController;
use App\Http\Controllers\MatchVerificationController;
use App\Http\Controllers\FriendlyDuelController;
use App\Http\Controllers\LeaderboardController;
use App\Http\Controllers\SupportController;
use App\Http\Controllers\ThemeController;
use App\Http\Controllers\TierController;
use App\Http\Controllers\UIConfigController;
use App\Http\Controllers\GlobalSearchController;
use App\Http\Controllers\RecommendationController;
use App\Http\Controllers\DailySpinController;
use App\Http\Controllers\ShoutoutController;
use App\Http\Controllers\CrewSponsorshipController;
use App\Http\Controllers\ViralGrowthController;
use App\Http\Controllers\WinSharingController;
use App\Http\Controllers\AutoPostingController;
use App\Http\Controllers\CrewWarsController;
use App\Http\Controllers\DailyChallengesController;
use App\Http\Controllers\HypeFeedController;
use App\Http\Controllers\SocialInteractionsController;

/*
|--------------------------------------------------------------------------
| API Routes
|--------------------------------------------------------------------------
|
| Here is where you can register API routes for your application. These
| routes are loaded by the RouteServiceProvider and all of them will
| be assigned to the "api" middleware group. Make something great!
|
*/

// Public routes
Route::post('/auth/register', [AuthController::class, 'verifyOTP']);
Route::post('/auth/login', [AuthController::class, 'verifyOTP']);
Route::post('/auth/verify-otp', [AuthController::class, 'verifyOTP']);
Route::post('/auth/send-otp', [AuthController::class, 'sendOTP']);
Route::post('/auth/resend-otp', [AuthController::class, 'sendOTP']);

// App configuration (public)
Route::get('/app/config', [AppConfigController::class, 'getAppConfig']);
Route::get('/app/features', [AppConfigController::class, 'getFeatures']);

// Protected routes
Route::middleware('auth:sanctum')->group(function () {
    
    // Authentication routes
    Route::post('/auth/logout', [AuthController::class, 'logout']);
    Route::get('/auth/profile', [AuthController::class, 'getProfile']);
    Route::put('/auth/profile', [AuthController::class, 'updateProfile']);
    Route::post('/auth/change-password', [AuthController::class, 'changePassword']);
    Route::post('/auth/update-phone', [AuthController::class, 'updatePhone']);

    // Payment routes
    Route::prefix('payment')->group(function () {
        Route::post('/paystack/initialize', [PaymentController::class, 'initializePaystack']);
        Route::post('/paystack/verify', [PaymentController::class, 'verifyPaystack']);
        Route::post('/flutterwave/initialize', [PaymentController::class, 'initializeFlutterwave']);
        Route::post('/flutterwave/verify', [PaymentController::class, 'verifyFlutterwave']);
        Route::get('/banks', [PaymentController::class, 'getBanks']);
        Route::post('/resolve-account', [PaymentController::class, 'resolveAccountNumber']);
        Route::post('/withdrawal', [PaymentController::class, 'createWithdrawal']);
        Route::get('/history', [PaymentController::class, 'getPaymentHistory']);
    });

    // WebSocket routes
    Route::prefix('websocket')->group(function () {
        Route::post('/location/update', [WebSocketController::class, 'updateLocation']);
        Route::post('/chat/send', [WebSocketController::class, 'sendChatMessage']);
        Route::post('/notification/send', [WebSocketController::class, 'sendNotification']);
        Route::post('/challenge/update', [WebSocketController::class, 'updateChallenge']);
        Route::post('/tournament/update', [WebSocketController::class, 'updateTournament']);
        Route::get('/nearby-players', [WebSocketController::class, 'getNearbyPlayers']);
        Route::post('/notification/read', [WebSocketController::class, 'markNotificationAsRead']);
        Route::get('/connection-status', [WebSocketController::class, 'getConnectionStatus']);
    });

    // Location routes
    Route::prefix('location')->group(function () {
        Route::get('/nearby-players', [LocationController::class, 'getNearbyPlayers']);
        Route::get('/nearby-venues', [LocationController::class, 'getNearbyVenues']);
        Route::post('/update', [LocationController::class, 'updateLocation']);
        Route::get('/history', [LocationController::class, 'getLocationHistory']);
        Route::post('/privacy/update', [LocationController::class, 'updatePrivacySettings']);
    });

    // ShotLab routes
    Route::prefix('shotlab')->group(function () {
        Route::get('/categories', [ShotLabController::class, 'getCategories']);
        Route::get('/drills', [ShotLabController::class, 'getDrills']);
        Route::get('/drill/{id}', [ShotLabController::class, 'getDrill']);
        Route::post('/drill/{id}/execute', [ShotLabController::class, 'executeDrill']);
        Route::get('/progress', [ShotLabController::class, 'getProgress']);
        Route::get('/leaderboard', [ShotLabController::class, 'getLeaderboard']);
    });

    // Feed routes
    Route::prefix('feed')->group(function () {
        Route::get('/', [FeedController::class, 'getFeed']);
        Route::post('/post', [FeedController::class, 'createPost']);
        Route::get('/post/{id}', [FeedController::class, 'getPost']);
        Route::put('/post/{id}', [FeedController::class, 'updatePost']);
        Route::delete('/post/{id}', [FeedController::class, 'deletePost']);
        Route::post('/post/{id}/like', [FeedController::class, 'likePost']);
        Route::post('/post/{id}/comment', [FeedController::class, 'addComment']);
        Route::get('/post/{id}/comments', [FeedController::class, 'getComments']);
    });

    // Hype Feed routes (Social-first features)
    Route::prefix('feed/hype')->group(function () {
        Route::get('/', [HypeFeedController::class, 'index']);
        Route::post('/auto-post/win', [HypeFeedController::class, 'autoPostWin']);
        Route::post('/auto-post/rank-up', [HypeFeedController::class, 'autoPostRankUp']);
        Route::post('/auto-post/crew-win', [HypeFeedController::class, 'autoPostCrewWin']);
        Route::post('/auto-post/reward-chest', [HypeFeedController::class, 'autoPostRewardChest']);
        Route::post('/shoutout', [HypeFeedController::class, 'createShoutout']);
        Route::post('/update-trending', [HypeFeedController::class, 'updateTrendingStatus']);
    });

    // Social Interactions routes
    Route::prefix('feed')->group(function () {
        Route::post('/{id}/like', [SocialInteractionsController::class, 'likePost']);
        Route::post('/{id}/reaction', [SocialInteractionsController::class, 'addReaction']);
        Route::post('/{id}/comment', [SocialInteractionsController::class, 'addComment']);
        Route::get('/{id}/comments', [SocialInteractionsController::class, 'getComments']);
        Route::post('/{id}/share', [SocialInteractionsController::class, 'sharePost']);
        Route::post('/{id}/bookmark', [SocialInteractionsController::class, 'bookmarkPost']);
        Route::post('/{id}/unbookmark', [SocialInteractionsController::class, 'bookmarkPost']);
    });

    // Comment interactions
    Route::prefix('feed/comments')->group(function () {
        Route::post('/{id}/like', [SocialInteractionsController::class, 'likeComment']);
    });

    // User interactions
    Route::prefix('users')->group(function () {
        Route::post('/{id}/follow', [SocialInteractionsController::class, 'followUser']);
        Route::post('/{id}/unfollow', [SocialInteractionsController::class, 'followUser']);
    });

    // Bookmarks
    Route::get('/bookmarks', [SocialInteractionsController::class, 'getBookmarks']);

    // Dispute Resolution (User routes)
    Route::prefix('disputes')->group(function () {
        Route::get('/my-disputes', [DisputeResolutionController::class, 'getUserDisputes']);
        Route::post('/', [DisputeResolutionController::class, 'store']);
        Route::get('/{id}', [DisputeResolutionController::class, 'show']);
    });

    // Push Notifications (User routes)
    Route::prefix('notifications')->group(function () {
        Route::get('/', [PushNotificationController::class, 'index']);
        Route::get('/settings', [PushNotificationController::class, 'getSettings']);
        Route::put('/settings', [PushNotificationController::class, 'updateSettings']);
        Route::post('/{id}/read', [PushNotificationController::class, 'markAsRead']);
        Route::post('/mark-all-read', [PushNotificationController::class, 'markAllAsRead']);
        Route::delete('/{id}', [PushNotificationController::class, 'destroy']);
        Route::get('/stats', [PushNotificationController::class, 'getStats']);
        Route::post('/test', [PushNotificationController::class, 'testNotification']);
    });

    // Viral Growth routes
    Route::prefix('referrals')->group(function () {
        Route::get('/stats', [ViralGrowthController::class, 'getReferralStats']);
        Route::get('/friends', [ViralGrowthController::class, 'getInvitedFriends']);
        Route::get('/rewards', [ViralGrowthController::class, 'getInviteRewards']);
        Route::post('/invite', [ViralGrowthController::class, 'sendInvites']);
    });

    // Win sharing
    Route::post('/wins/share', [ViralGrowthController::class, 'shareWin']);

    // Crew battles
    Route::prefix('crew-battles')->group(function () {
        Route::get('/', [ViralGrowthController::class, 'getCrewBattles']);
        Route::get('/stats', [ViralGrowthController::class, 'getCrewBattleStats']);
        Route::post('/{id}/register', [ViralGrowthController::class, 'registerForBattle']);
        Route::post('/{id}/unregister', [ViralGrowthController::class, 'unregisterFromBattle']);
    });

    // Auto-posting settings
    Route::prefix('settings')->group(function () {
        Route::get('/auto-posting', [AutoPostingController::class, 'getSettings']);
        Route::put('/auto-posting', [AutoPostingController::class, 'updateSettings']);
        Route::post('/auto-posting/reset', [AutoPostingController::class, 'resetToDefaults']);
        Route::post('/auto-posting/test', [AutoPostingController::class, 'testAutoPosting']);
        Route::get('/auto-posting/stats', [AutoPostingController::class, 'getStats']);
    });

    // Win sharing
    Route::prefix('wins')->group(function () {
        Route::post('/share', [WinSharingController::class, 'shareWin']);
        Route::get('/sharing/stats', [WinSharingController::class, 'getSharingStats']);
        Route::get('/sharing/trending', [WinSharingController::class, 'getTrendingWins']);
        Route::get('/sharing/templates', [WinSharingController::class, 'getSharingTemplates']);
    });

    // Crew wars
    Route::prefix('crew-wars')->group(function () {
        Route::get('/', [CrewWarsController::class, 'index']);
        Route::post('/', [CrewWarsController::class, 'store']);
        Route::get('/stats', [CrewWarsController::class, 'stats']);
        Route::get('/{id}', [CrewWarsController::class, 'show']);
        Route::post('/{id}/register', [CrewWarsController::class, 'register']);
        Route::post('/{id}/unregister', [CrewWarsController::class, 'unregister']);
        Route::post('/{id}/start', [CrewWarsController::class, 'start']);
        Route::post('/{id}/complete', [CrewWarsController::class, 'complete']);
    });

    // Crew voting (TODO: Implement CrewVotingController)
    // Route::prefix('crew-votes')->group(function () {
    //     Route::get('/', [CrewVotingController::class, 'index']);
    //     Route::post('/', [CrewVotingController::class, 'store']);
    //     Route::get('/{id}', [CrewVotingController::class, 'show']);
    //     Route::post('/{id}/vote', [CrewVotingController::class, 'vote']);
    //     Route::post('/{id}/close', [CrewVotingController::class, 'close']);
    // });

    // Daily challenges
    Route::prefix('challenges')->group(function () {
        Route::get('/daily', [DailyChallengesController::class, 'index']);
        Route::get('/streak', [DailyChallengesController::class, 'getStreak']);
        Route::get('/stats', [DailyChallengesController::class, 'getStats']);
        Route::get('/{id}', [DailyChallengesController::class, 'show']);
        Route::post('/{id}/start', [DailyChallengesController::class, 'start']);
        Route::post('/{id}/complete', [DailyChallengesController::class, 'complete']);
        Route::post('/{id}/progress', [DailyChallengesController::class, 'updateProgress']);
    });

    // KYC Verification
    Route::prefix('kyc')->group(function () {
        Route::get('/verification', [KYCVerificationController::class, 'getVerification']);
        Route::post('/submit', [KYCVerificationController::class, 'submit']);
        Route::post('/upload-document', [KYCVerificationController::class, 'uploadDocument']);
        Route::get('/requirements', [KYCVerificationController::class, 'getRequirements']);
        Route::get('/stats', [KYCVerificationController::class, 'getStats']);
        
        // Admin routes
        Route::get('/admin/all', [KYCVerificationController::class, 'getAll']);
        Route::post('/admin/{id}/approve', [KYCVerificationController::class, 'approve']);
        Route::post('/admin/{id}/reject', [KYCVerificationController::class, 'reject']);
    });

    // Shop routes
    Route::prefix('shop')->group(function () {
        Route::get('/products', [ShopController::class, 'getProducts']);
        Route::get('/product/{id}', [ShopController::class, 'getProduct']);
        Route::post('/purchase', [ShopController::class, 'purchaseProduct']);
        Route::get('/orders', [ShopController::class, 'getOrders']);
        Route::get('/categories', [ShopController::class, 'getCategories']);
    });

    // QR Bonus routes
    Route::prefix('qr-bonus')->group(function () {
        Route::post('/scan', [QRBonusController::class, 'scanQRCode']);
        Route::get('/history', [QRBonusController::class, 'getScanHistory']);
        Route::get('/available', [QRBonusController::class, 'getAvailableBonuses']);
    });

    // Notification routes
    Route::prefix('notifications')->group(function () {
        Route::get('/', [NotificationController::class, 'getNotifications']);
        Route::get('/unread-count', [NotificationController::class, 'getUnreadCount']);
        Route::post('/{id}/read', [NotificationController::class, 'markAsRead']);
        Route::post('/mark-all-read', [NotificationController::class, 'markAllAsRead']);
        Route::get('/settings', [NotificationController::class, 'getSettings']);
        Route::put('/settings', [NotificationController::class, 'updateSettings']);
    });

    // Search routes
    Route::prefix('search')->group(function () {
        Route::get('/', [SearchController::class, 'search']);
        Route::get('/users', [SearchController::class, 'searchUsers']);
        Route::get('/venues', [SearchController::class, 'searchVenues']);
        Route::get('/posts', [SearchController::class, 'searchPosts']);
        Route::get('/challenges', [SearchController::class, 'searchChallenges']);
        Route::get('/tournaments', [SearchController::class, 'searchTournaments']);
        Route::get('/crews', [SearchController::class, 'searchCrews']);
        Route::get('/suggestions', [SearchController::class, 'getSuggestions']);
        Route::get('/popular', [SearchController::class, 'getPopularSearches']);
        Route::get('/recent', [SearchController::class, 'getRecentSearches']);
        Route::post('/save', [SearchController::class, 'saveSearch']);
        Route::get('/analytics', [SearchController::class, 'getSearchAnalytics']);
    });

    // Geofencing routes
    Route::prefix('geofencing')->group(function () {
        Route::post('/location', [GeofencingController::class, 'updateLocation']);
        Route::get('/challenge-eligibility/{challengeId}', [GeofencingController::class, 'checkChallengeEligibility']);
        Route::get('/nearby-venues', [GeofencingController::class, 'getNearbyVenues']);
        Route::get('/verify-venue/{venueId}', [GeofencingController::class, 'verifyVenueLocation']);
        Route::get('/recommendations', [GeofencingController::class, 'getRecommendations']);
        Route::post('/calculate-distance', [GeofencingController::class, 'calculateDistance']);
        Route::post('/validate-coordinates', [GeofencingController::class, 'validateCoordinates']);
    });

    // Match Verification routes
    Route::prefix('match-verification')->group(function () {
        Route::post('/verify', [MatchVerificationController::class, 'verifyMatch']);
        Route::get('/{verificationId}', [MatchVerificationController::class, 'getVerificationDetails']);
        Route::post('/{verificationId}/verify-integrity', [MatchVerificationController::class, 'verifyProofIntegrity']);
        Route::get('/stats/overview', [MatchVerificationController::class, 'getVerificationStats']);
        Route::get('/history/user', [MatchVerificationController::class, 'getUserVerificationHistory']);
        Route::get('/analytics', [MatchVerificationController::class, 'getVerificationAnalytics']);
    });

    // Admin Match Verification routes
    Route::prefix('admin/match-verification')->group(function () {
        Route::get('/pending', [MatchVerificationController::class, 'getPendingVerifications']);
        Route::post('/{verificationId}/approve', [MatchVerificationController::class, 'approveVerification']);
        Route::post('/{verificationId}/reject', [MatchVerificationController::class, 'rejectVerification']);
    });

    // Challenge routes
    Route::prefix('challenges')->group(function () {
        Route::get('/', [ChallengeController::class, 'index']);
        Route::post('/create', [ChallengeController::class, 'store']);
        Route::get('/{id}', [ChallengeController::class, 'show']);
        Route::post('/{id}/accept', [ChallengeController::class, 'accept']);
        Route::post('/{id}/decline', [ChallengeController::class, 'decline']);
        Route::post('/{id}/complete', [ChallengeController::class, 'submitResult']);
        Route::post('/{id}/dispute', [ChallengeController::class, 'createDispute']);
    });

    // Tournament routes
    Route::prefix('tournaments')->group(function () {
        Route::get('/', [TournamentController::class, 'getTournaments']);
        Route::post('/create', [TournamentController::class, 'createTournament']);
        Route::get('/{id}', [TournamentController::class, 'getTournament']);
        Route::post('/{id}/join', [TournamentController::class, 'joinTournament']);
        Route::post('/{id}/leave', [TournamentController::class, 'leaveTournament']);
        Route::get('/{id}/bracket', [TournamentController::class, 'getBracket']);
        Route::post('/{id}/vote', [TournamentController::class, 'voteForSchedule']);
    });

    // Friendship routes
    Route::prefix('friends')->group(function () {
        Route::get('/', [FriendshipController::class, 'getFriends']);
        Route::get('/requests', [FriendshipController::class, 'getFriendRequests']);
        Route::post('/send-request', [FriendshipController::class, 'sendFriendRequest']);
        Route::post('/{id}/accept', [FriendshipController::class, 'acceptFriendRequest']);
        Route::post('/{id}/decline', [FriendshipController::class, 'declineFriendRequest']);
        Route::delete('/{id}', [FriendshipController::class, 'removeFriend']);
        Route::get('/search', [FriendshipController::class, 'searchUsers']);
    });

    // Wallet routes
    Route::prefix('wallet')->group(function () {
        Route::get('/', [WalletController::class, 'getWallet']);
        Route::post('/top-up', [WalletController::class, 'topUp']);
        Route::post('/withdraw', [WalletController::class, 'withdraw']);
        Route::get('/transactions', [WalletController::class, 'getTransactions']);
        Route::get('/balance', [WalletController::class, 'getBalance']);
    });

    // Gamification routes
    Route::prefix('gamification')->group(function () {
        Route::get('/stats', [GamificationController::class, 'getStats']);
        Route::get('/achievements', [GamificationController::class, 'getAchievements']);
        Route::get('/leaderboard', [GamificationController::class, 'getLeaderboard']);
        Route::get('/quests', [GamificationController::class, 'getQuests']);
        Route::post('/quest/{id}/complete', [GamificationController::class, 'completeQuest']);
    });

    // Booking routes
    Route::prefix('bookings')->group(function () {
        Route::get('/', [BookingController::class, 'getBookings']);
        Route::post('/create', [BookingController::class, 'createBooking']);
        Route::get('/{id}', [BookingController::class, 'getBooking']);
        Route::put('/{id}', [BookingController::class, 'updateBooking']);
        Route::delete('/{id}', [BookingController::class, 'cancelBooking']);
    });

    // Crew routes
    Route::prefix('crews')->group(function () {
        Route::get('/', [CrewController::class, 'getCrews']);
        Route::post('/create', [CrewController::class, 'createCrew']);
        Route::get('/{id}', [CrewController::class, 'getCrew']);
        Route::put('/{id}', [CrewController::class, 'updateCrew']);
        Route::delete('/{id}', [CrewController::class, 'deleteCrew']);
        Route::post('/{id}/join', [CrewController::class, 'joinCrew']);
        Route::post('/{id}/leave', [CrewController::class, 'leaveCrew']);
        Route::post('/{id}/invite', [CrewInvitationController::class, 'sendInvitation']);
        Route::post('/invitations/{id}/accept', [CrewInvitationController::class, 'acceptInvitation']);
        Route::post('/invitations/{id}/decline', [CrewInvitationController::class, 'declineInvitation']);
    });

    // Support routes
    Route::prefix('support')->group(function () {
        Route::get('/tickets', [SupportController::class, 'getTickets']);
        Route::post('/ticket', [SupportController::class, 'createTicket']);
        Route::get('/ticket/{id}', [SupportController::class, 'getTicket']);
        Route::post('/ticket/{id}/reply', [SupportController::class, 'replyToTicket']);
    });

    // Feedback routes
    Route::prefix('feedback')->group(function () {
        Route::post('/submit', [FeedbackController::class, 'submitFeedback']);
        Route::get('/categories', [FeedbackController::class, 'getCategories']);
    });

    // Analytics routes
    Route::prefix('analytics')->group(function () {
        Route::get('/user-stats', [AnalyticsController::class, 'getUserStats']);
        Route::get('/performance', [AnalyticsController::class, 'getPerformance']);
    });

    // Global Search routes
    Route::prefix('search')->group(function () {
        Route::get('/', [GlobalSearchController::class, 'search']);
        Route::get('/suggestions', [GlobalSearchController::class, 'suggestions']);
    });

    // Recommendation routes
    Route::prefix('recommendations')->group(function () {
        Route::get('/', [RecommendationController::class, 'getRecommendations']);
        Route::post('/preferences', [RecommendationController::class, 'updatePreferences']);
    });

    // Theme routes
    Route::prefix('theme')->group(function () {
        Route::get('/current', [ThemeController::class, 'getCurrentTheme']);
        Route::post('/set', [ThemeController::class, 'setTheme']);
        Route::get('/available', [ThemeController::class, 'getAvailableThemes']);
    });

    // UI Config routes
    Route::prefix('ui-config')->group(function () {
        Route::get('/', [UIConfigController::class, 'getConfig']);
        Route::put('/', [UIConfigController::class, 'updateConfig']);
    });

    // Config API routes for Premium UI System
    Route::prefix('config')->group(function () {
        // Analytics routes
        Route::prefix('analytics')->group(function () {
            Route::post('/track', [AnalyticsController::class, 'trackEvent']);
            Route::get('/events', [AnalyticsController::class, 'getAnalytics']);
            Route::get('/performance', [AnalyticsController::class, 'getPerformanceMetrics']);
            Route::get('/engagement', [AnalyticsController::class, 'getUserEngagement']);
        });

        // Theme routes
        Route::prefix('themes')->group(function () {
            Route::get('/', [ThemeController::class, 'getAvailableThemes']);
            Route::post('/user', [ThemeController::class, 'setUserTheme']);
            Route::get('/user', [ThemeController::class, 'getUserTheme']);
            Route::post('/custom', [ThemeController::class, 'createCustomTheme']);
        });

        // Celebration routes
        Route::prefix('celebrations')->group(function () {
            Route::post('/trigger', [CelebrationController::class, 'triggerCelebration']);
            Route::get('/history', [CelebrationController::class, 'getCelebrationHistory']);
            Route::get('/stats', [CelebrationController::class, 'getCelebrationStats']);
            Route::get('/leaderboard', [CelebrationController::class, 'getCelebrationLeaderboard']);
        });

        // Feedback routes
        Route::prefix('feedback')->group(function () {
            Route::post('/submit', [FeedbackController::class, 'submitFeedback']);
            Route::get('/categories', [FeedbackController::class, 'getCategories']);
            Route::get('/user', [FeedbackController::class, 'getUserFeedback']);
            Route::get('/stats', [FeedbackController::class, 'getFeedbackStats']);
            Route::put('/{id}/status', [FeedbackController::class, 'updateFeedbackStatus']);
        });

        // UI Configuration routes
        Route::prefix('ui-config')->group(function () {
            Route::get('/', [UIConfigController::class, 'getConfig']);
            Route::post('/', [UIConfigController::class, 'setConfig']);
            Route::get('/{type}', [UIConfigController::class, 'getConfigByType']);
            Route::delete('/{key}', [UIConfigController::class, 'deleteConfig']);
            Route::delete('/', [UIConfigController::class, 'resetConfig']);
        });
    });

    // Admin routes
    Route::prefix('admin')->middleware('admin')->group(function () {
        Route::get('/dashboard', [AdminDashboardController::class, 'getDashboard']);
        Route::get('/users', [AdminDashboardController::class, 'getUsers']);
        Route::put('/users/{id}/status', [AdminDashboardController::class, 'updateUserStatus']);
        Route::get('/analytics', [AnalyticsController::class, 'getAdminAnalytics']);
        Route::get('/settings', [AppSettingsController::class, 'getSettings']);
        Route::put('/settings', [AppSettingsController::class, 'updateSettings']);
        Route::get('/features', [FeatureManagementController::class, 'getFeatures']);
        Route::put('/features', [FeatureManagementController::class, 'updateFeatures']);
        Route::get('/content', [ContentManagementController::class, 'getContent']);
        Route::put('/content', [ContentManagementController::class, 'updateContent']);
        Route::get('/fraud-detection', [FraudDetectionController::class, 'getFraudReports']);
        Route::post('/fraud-detection/{id}/resolve', [FraudDetectionController::class, 'resolveFraudReport']);
        
        // Dispute Resolution
        Route::get('/disputes', [DisputeResolutionController::class, 'index']);
        Route::get('/disputes/{id}', [DisputeResolutionController::class, 'show']);
        Route::post('/disputes', [DisputeResolutionController::class, 'store']);
        Route::put('/disputes/{id}/status', [DisputeResolutionController::class, 'updateStatus']);
        Route::post('/disputes/{id}/notes', [DisputeResolutionController::class, 'addNote']);
        Route::post('/disputes/{id}/assign', [DisputeResolutionController::class, 'assign']);
        Route::post('/disputes/{id}/escalate', [DisputeResolutionController::class, 'escalate']);
        Route::get('/disputes/stats', [DisputeResolutionController::class, 'getStats']);
        
        // Transaction Audit
        Route::get('/transaction-audit', [TransactionAuditController::class, 'index']);
        Route::get('/transaction-audit/{id}', [TransactionAuditController::class, 'show']);
        Route::get('/transaction-audit/{id}/audit-trail', [TransactionAuditController::class, 'getAuditTrail']);
        Route::get('/transaction-audit/stats', [TransactionAuditController::class, 'getStats']);
        Route::get('/transaction-audit/export', [TransactionAuditController::class, 'export']);
        Route::get('/transaction-audit/suspicious', [TransactionAuditController::class, 'getSuspiciousTransactions']);
        Route::get('/transaction-audit/patterns', [TransactionAuditController::class, 'getTransactionPatterns']);
        Route::post('/transaction-audit/{id}/audit-entry', [TransactionAuditController::class, 'createAuditEntry']);
        
        // Push Notifications
        Route::get('/notifications', [PushNotificationController::class, 'index']);
        Route::get('/notifications/settings', [PushNotificationController::class, 'getSettings']);
        Route::put('/notifications/settings', [PushNotificationController::class, 'updateSettings']);
        Route::post('/notifications/{id}/read', [PushNotificationController::class, 'markAsRead']);
        Route::post('/notifications/mark-all-read', [PushNotificationController::class, 'markAllAsRead']);
        Route::delete('/notifications/{id}', [PushNotificationController::class, 'destroy']);
        Route::post('/notifications/send', [PushNotificationController::class, 'sendNotification']);
        Route::post('/notifications/send-bulk', [PushNotificationController::class, 'sendBulkNotifications']);
        Route::get('/notifications/stats', [PushNotificationController::class, 'getStats']);
        Route::post('/notifications/test', [PushNotificationController::class, 'testNotification']);
        Route::get('/notifications/templates', [PushNotificationController::class, 'getTemplates']);
    });

    // Agent routes
    Route::prefix('agent')->middleware('agent')->group(function () {
        Route::get('/dashboard', [AdminDashboardController::class, 'getAgentDashboard']);
        Route::get('/venues', [AdminDashboardController::class, 'getAgentVenues']);
        Route::get('/bookings', [BookingController::class, 'getAgentBookings']);
        Route::get('/commissions', [AdminDashboardController::class, 'getCommissions']);
        Route::get('/booking-optimization', [AdminDashboardController::class, 'getBookingOptimization']);
        Route::get('/revenue-forecast', [AdminDashboardController::class, 'getRevenueForecast']);
        Route::get('/customer-analytics', [AdminDashboardController::class, 'getCustomerAnalytics']);
    });

    // Attendant routes
    Route::prefix('attendant')->middleware('attendant')->group(function () {
        Route::get('/dashboard', [AdminDashboardController::class, 'getAttendantDashboard']);
        Route::get('/tables', [AdminDashboardController::class, 'getTables']);
        Route::post('/table/{id}/status', [AdminDashboardController::class, 'updateTableStatus']);
        Route::get('/check-ins', [AdminDashboardController::class, 'getCheckIns']);
        Route::get('/maintenance-tasks', [AdminDashboardController::class, 'getMaintenanceTasks']);
        Route::get('/inventory', [AdminDashboardController::class, 'getInventory']);
        Route::get('/shifts', [AdminDashboardController::class, 'getShifts']);
        Route::post('/maintenance-task/{id}/complete', [AdminDashboardController::class, 'completeMaintenanceTask']);
        Route::post('/inventory/{id}/restock', [AdminDashboardController::class, 'restockInventory']);
        Route::post('/shift/start', [AdminDashboardController::class, 'startShift']);
        Route::post('/shift/end', [AdminDashboardController::class, 'endShift']);
    });

});

// Webhook routes (no authentication required)
Route::prefix('webhooks')->group(function () {
    Route::post('/paystack', [PaymentController::class, 'handlePaystackWebhook']);
    Route::post('/flutterwave', [PaymentController::class, 'handleFlutterwaveWebhook']);
    Route::post('/monnify', [PaymentController::class, 'handleMonnifyWebhook']);
});

// Health check route
Route::get('/health', function () {
    return response()->json([
        'status' => 'healthy',
        'timestamp' => now()->toISOString(),
        'version' => '1.0.0'
    ]);
});

// Daily Spin routes
Route::prefix('daily-spin')->middleware('auth:sanctum')->group(function () {
    Route::post('/spin', [DailySpinController::class, 'spin']);
    Route::get('/streak-info', [DailySpinController::class, 'getStreakInfo']);
    Route::get('/history', [DailySpinController::class, 'getSpinHistory']);
    Route::get('/stats', [DailySpinController::class, 'getStats'])->middleware('admin');
});

// Shoutout routes
Route::prefix('shoutouts')->middleware('auth:sanctum')->group(function () {
    Route::post('/create', [ShoutoutController::class, 'createShoutout']);
    Route::get('/stats', [ShoutoutController::class, 'getUserStats']);
    Route::get('/feed', [ShoutoutController::class, 'getFeedPosts']);
    Route::get('/history', [ShoutoutController::class, 'getUserHistory']);
    Route::get('/analytics', [ShoutoutController::class, 'getAnalytics'])->middleware('admin');
    Route::post('/cleanup', [ShoutoutController::class, 'cleanupExpired'])->middleware('admin');
});

// Crew Sponsorship routes
Route::prefix('sponsorships')->middleware('auth:sanctum')->group(function () {
    Route::post('/create', [CrewSponsorshipController::class, 'createSponsorship']);
    Route::get('/crew-stats', [CrewSponsorshipController::class, 'getCrewStats']);
    Route::get('/history', [CrewSponsorshipController::class, 'getSponsorHistory']);
    Route::get('/banners', [CrewSponsorshipController::class, 'getActiveBanners']);
    Route::get('/perks', [CrewSponsorshipController::class, 'getActivePerks']);
    Route::get('/banner-types', [CrewSponsorshipController::class, 'getBannerTypes']);
    Route::get('/perk-types', [CrewSponsorshipController::class, 'getPerkTypes']);
    Route::get('/analytics', [CrewSponsorshipController::class, 'getAnalytics'])->middleware('admin');
    Route::post('/{id}/activate', [CrewSponsorshipController::class, 'activateSponsorship'])->middleware('admin');
    Route::post('/cleanup', [CrewSponsorshipController::class, 'cleanupExpired'])->middleware('admin');
});