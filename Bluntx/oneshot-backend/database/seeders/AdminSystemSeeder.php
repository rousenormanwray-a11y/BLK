<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\AdminFeatureControl;
use App\Models\DynamicContent;
use App\Models\AppSetting;

class AdminSystemSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $this->seedAdminFeatures();
        $this->seedDynamicContent();
        $this->seedAppSettings();
    }

    /**
     * Seed admin feature controls
     */
    private function seedAdminFeatures(): void
    {
        $features = [
            // Core Features
            [
                'feature_key' => 'user_authentication',
                'feature_name' => 'User Authentication',
                'description' => 'OTP-based user authentication system',
                'is_enabled' => true,
                'is_visible' => true,
                'permissions' => ['user', 'admin'],
                'settings' => [
                    'otp_expiry_minutes' => 5,
                    'max_login_attempts' => 3,
                    'session_timeout_hours' => 24,
                ],
                'category' => 'core',
                'sort_order' => 1,
                'icon' => 'shield-check',
                'color' => '#10B981',
            ],
            [
                'feature_key' => 'wallet_system',
                'feature_name' => 'Wallet System',
                'description' => 'Dual currency wallet with cash and points',
                'is_enabled' => true,
                'is_visible' => true,
                'permissions' => ['user', 'admin'],
                'settings' => [
                    'min_topup_amount' => 100,
                    'max_topup_amount' => 100000,
                    'withdrawal_fee_percentage' => 2.5,
                    'points_conversion_rate' => 10, // 1 NGN = 10 points
                ],
                'category' => 'core',
                'sort_order' => 2,
                'icon' => 'wallet',
                'color' => '#F59E0B',
            ],
            [
                'feature_key' => 'booking_system',
                'feature_name' => 'Table Booking',
                'description' => 'Venue and table booking system',
                'is_enabled' => true,
                'is_visible' => true,
                'permissions' => ['user', 'admin', 'attendant'],
                'settings' => [
                    'booking_advance_hours' => 24,
                    'cancellation_hours' => 2,
                    'max_booking_duration_hours' => 4,
                    'qr_code_expiry_hours' => 1,
                ],
                'category' => 'core',
                'sort_order' => 3,
                'icon' => 'calendar',
                'color' => '#3B82F6',
            ],

            // Gaming Features
            [
                'feature_key' => 'challenge_system',
                'feature_name' => 'PvP Challenges',
                'description' => 'Player vs Player challenge system with stakes',
                'is_enabled' => true,
                'is_visible' => true,
                'permissions' => ['user', 'admin'],
                'settings' => [
                    'min_stake_amount' => 50,
                    'max_stake_amount' => 50000,
                    'challenge_timeout_hours' => 24,
                    'escrow_fee_percentage' => 5,
                    'insurance_available' => true,
                ],
                'category' => 'gaming',
                'sort_order' => 4,
                'icon' => 'sword',
                'color' => '#EF4444',
            ],
            [
                'feature_key' => 'tournament_system',
                'feature_name' => 'Tournaments',
                'description' => 'Tournament management and bracket system',
                'is_enabled' => true,
                'is_visible' => true,
                'permissions' => ['user', 'admin'],
                'settings' => [
                    'min_entry_fee' => 100,
                    'max_participants' => 64,
                    'registration_deadline_hours' => 24,
                    'auto_bracket_generation' => true,
                ],
                'category' => 'gaming',
                'sort_order' => 5,
                'icon' => 'trophy',
                'color' => '#8B5CF6',
            ],
            [
                'feature_key' => 'leaderboard_system',
                'feature_name' => 'Leaderboards',
                'description' => 'Global and venue-specific leaderboards',
                'is_enabled' => true,
                'is_visible' => true,
                'permissions' => ['user', 'admin'],
                'settings' => [
                    'update_frequency_minutes' => 15,
                    'show_top_count' => 100,
                    'include_venue_leaderboards' => true,
                ],
                'category' => 'gaming',
                'sort_order' => 6,
                'icon' => 'crown',
                'color' => '#F59E0B',
            ],

            // Social Features
            [
                'feature_key' => 'crew_system',
                'feature_name' => 'Crews & Teams',
                'description' => 'Crew formation and management system',
                'is_enabled' => true,
                'is_visible' => true,
                'permissions' => ['user', 'admin'],
                'settings' => [
                    'max_crew_size' => 20,
                    'max_crews_per_user' => 3,
                    'crew_creation_fee' => 0,
                    'allow_crew_wars' => true,
                ],
                'category' => 'social',
                'sort_order' => 7,
                'icon' => 'users',
                'color' => '#06B6D4',
            ],
            [
                'feature_key' => 'crew_tournaments',
                'feature_name' => 'Crew Tournaments',
                'description' => 'Crew-based tournament system with voting',
                'is_enabled' => true,
                'is_visible' => true,
                'permissions' => ['user', 'admin'],
                'settings' => [
                    'voting_deadline_hours' => 48,
                    'max_proposed_dates' => 5,
                    'max_proposed_venues' => 3,
                    'weighted_voting' => true,
                ],
                'category' => 'social',
                'sort_order' => 8,
                'icon' => 'user-group',
                'color' => '#8B5CF6',
            ],
            [
                'feature_key' => 'feed_system',
                'feature_name' => 'Social Feed',
                'description' => 'Social activity feed and content sharing',
                'is_enabled' => true,
                'is_visible' => true,
                'permissions' => ['user', 'admin'],
                'settings' => [
                    'max_post_length' => 500,
                    'allow_image_uploads' => true,
                    'allow_video_uploads' => true,
                    'moderation_required' => false,
                ],
                'category' => 'social',
                'sort_order' => 9,
                'icon' => 'chat-bubble-left-right',
                'color' => '#10B981',
            ],

            // Practice & Learning
            [
                'feature_key' => 'shotlab_system',
                'feature_name' => 'ShotLab Practice',
                'description' => 'Practice drills and skill development',
                'is_enabled' => true,
                'is_visible' => true,
                'permissions' => ['user', 'admin'],
                'settings' => [
                    'free_drills_count' => 5,
                    'premium_drill_price' => 200,
                    'xp_reward_per_drill' => 10,
                    'leaderboard_enabled' => true,
                ],
                'category' => 'practice',
                'sort_order' => 10,
                'icon' => 'academic-cap',
                'color' => '#F59E0B',
            ],

            // Admin Features
            [
                'feature_key' => 'admin_panel',
                'feature_name' => 'Admin Panel',
                'description' => 'Administrative control panel',
                'is_enabled' => true,
                'is_visible' => false,
                'permissions' => ['admin'],
                'settings' => [
                    'audit_log_retention_days' => 365,
                    'backup_frequency_hours' => 24,
                    'maintenance_mode' => false,
                ],
                'category' => 'admin',
                'sort_order' => 11,
                'icon' => 'cog-6-tooth',
                'color' => '#6B7280',
            ],
            [
                'feature_key' => 'attendant_console',
                'feature_name' => 'Attendant Console',
                'description' => 'Venue attendant management interface',
                'is_enabled' => true,
                'is_visible' => false,
                'permissions' => ['attendant', 'admin'],
                'settings' => [
                    'table_status_update_interval' => 30,
                    'allow_manual_booking' => true,
                    'require_photo_proof' => false,
                ],
                'category' => 'admin',
                'sort_order' => 12,
                'icon' => 'computer-desktop',
                'color' => '#3B82F6',
            ],
        ];

        foreach ($features as $feature) {
            AdminFeatureControl::updateOrCreate(
                ['feature_key' => $feature['feature_key']],
                $feature
            );
        }
    }

    /**
     * Seed dynamic content
     */
    private function seedDynamicContent(): void
    {
        $content = [
            // Landing Page Content
            [
                'content_key' => 'landing_hero_title',
                'content_type' => 'text',
                'section' => 'landing',
                'title' => 'Hero Title',
                'content' => 'Rack Up. Show Up. Be King.',
                'description' => 'Main hero title on landing page',
                'is_active' => true,
                'metadata' => ['font_size' => '4xl', 'font_weight' => 'bold'],
                'sort_order' => 1,
            ],
            [
                'content_key' => 'landing_hero_subtitle',
                'content_type' => 'text',
                'section' => 'landing',
                'title' => 'Hero Subtitle',
                'content' => 'No be by mouth – show your skills!',
                'description' => 'Hero subtitle on landing page',
                'is_active' => true,
                'metadata' => ['font_size' => 'xl', 'color' => '#B3B3B3'],
                'sort_order' => 2,
            ],
            [
                'content_key' => 'landing_cta_button',
                'content_type' => 'text',
                'section' => 'landing',
                'title' => 'CTA Button Text',
                'content' => 'Start now on ONESHOT Web, join the streets.',
                'description' => 'Call-to-action button text',
                'is_active' => true,
                'metadata' => ['button_style' => 'primary'],
                'sort_order' => 3,
            ],

            // App Branding
            [
                'content_key' => 'app_name',
                'content_type' => 'text',
                'section' => 'branding',
                'title' => 'App Name',
                'content' => 'ONESHOT',
                'description' => 'Application name',
                'is_active' => true,
                'metadata' => ['display' => 'logo'],
                'sort_order' => 1,
            ],
            [
                'content_key' => 'app_slogan',
                'content_type' => 'text',
                'section' => 'branding',
                'title' => 'App Slogan',
                'content' => 'One Shot. One King.',
                'description' => 'Application tagline/slogan',
                'is_active' => true,
                'metadata' => ['display' => 'subtitle'],
                'sort_order' => 2,
            ],

            // Navigation Content
            [
                'content_key' => 'nav_home',
                'content_type' => 'text',
                'section' => 'navigation',
                'title' => 'Home Navigation',
                'content' => 'Home',
                'description' => 'Home navigation label',
                'is_active' => true,
                'metadata' => ['icon' => 'home'],
                'sort_order' => 1,
            ],
            [
                'content_key' => 'nav_crews',
                'content_type' => 'text',
                'section' => 'navigation',
                'title' => 'Crews Navigation',
                'content' => 'Crews',
                'description' => 'Crews navigation label',
                'is_active' => true,
                'metadata' => ['icon' => 'users'],
                'sort_order' => 2,
            ],
            [
                'content_key' => 'nav_tournaments',
                'content_type' => 'text',
                'section' => 'navigation',
                'title' => 'Tournaments Navigation',
                'content' => 'Tournaments',
                'description' => 'Tournaments navigation label',
                'is_active' => true,
                'metadata' => ['icon' => 'trophy'],
                'sort_order' => 3,
            ],
            [
                'content_key' => 'nav_wallet',
                'content_type' => 'text',
                'section' => 'navigation',
                'title' => 'Wallet Navigation',
                'content' => 'Wallet',
                'description' => 'Wallet navigation label',
                'is_active' => true,
                'metadata' => ['icon' => 'wallet'],
                'sort_order' => 4,
            ],
            [
                'content_key' => 'nav_profile',
                'content_type' => 'text',
                'section' => 'navigation',
                'title' => 'Profile Navigation',
                'content' => 'Profile',
                'description' => 'Profile navigation label',
                'is_active' => true,
                'metadata' => ['icon' => 'user'],
                'sort_order' => 5,
            ],

            // Feature Descriptions
            [
                'content_key' => 'feature_booking_title',
                'content_type' => 'text',
                'section' => 'features',
                'title' => 'Booking Feature Title',
                'content' => 'Book Your Table Online',
                'description' => 'Table booking feature title',
                'is_active' => true,
                'metadata' => ['feature' => 'booking'],
                'sort_order' => 1,
            ],
            [
                'content_key' => 'feature_booking_description',
                'content_type' => 'text',
                'section' => 'features',
                'title' => 'Booking Feature Description',
                'content' => 'Reserve your pool table instantly. No more waiting in line!',
                'description' => 'Table booking feature description',
                'is_active' => true,
                'metadata' => ['feature' => 'booking'],
                'sort_order' => 2,
            ],
            [
                'content_key' => 'feature_challenge_title',
                'content_type' => 'text',
                'section' => 'features',
                'title' => 'Challenge Feature Title',
                'content' => 'Call Out Challenger',
                'description' => 'Challenge feature title',
                'is_active' => true,
                'metadata' => ['feature' => 'challenge'],
                'sort_order' => 3,
            ],
            [
                'content_key' => 'feature_challenge_description',
                'content_type' => 'text',
                'section' => 'features',
                'title' => 'Challenge Feature Description',
                'content' => 'Challenge other players with stakes. Winner takes all!',
                'description' => 'Challenge feature description',
                'is_active' => true,
                'metadata' => ['feature' => 'challenge'],
                'sort_order' => 4,
            ],

            // Promotional Content
            [
                'content_key' => 'promo_banner_text',
                'content_type' => 'text',
                'section' => 'promotions',
                'title' => 'Promo Banner Text',
                'content' => 'Rack this week, win extra loot!',
                'description' => 'Promotional banner text',
                'is_active' => true,
                'metadata' => ['banner_type' => 'success', 'dismissible' => true],
                'sort_order' => 1,
            ],
            [
                'content_key' => 'limited_offer_text',
                'content_type' => 'text',
                'section' => 'promotions',
                'title' => 'Limited Offer Text',
                'content' => 'Limited time: Double XP for new Kings. Oya, join!',
                'description' => 'Limited time offer text',
                'is_active' => true,
                'metadata' => ['offer_type' => 'xp_boost', 'expires_at' => null],
                'sort_order' => 2,
            ],

            // Support Content
            [
                'content_key' => 'support_contact_email',
                'content_type' => 'text',
                'section' => 'support',
                'title' => 'Support Contact Email',
                'content' => 'support@oneshot.ng',
                'description' => 'Support contact email address',
                'is_active' => true,
                'metadata' => ['contact_type' => 'email'],
                'sort_order' => 1,
            ],
            [
                'content_key' => 'support_contact_phone',
                'content_type' => 'text',
                'section' => 'support',
                'title' => 'Support Contact Phone',
                'content' => '+234 800 ONESHOT',
                'description' => 'Support contact phone number',
                'is_active' => true,
                'metadata' => ['contact_type' => 'phone'],
                'sort_order' => 2,
            ],
        ];

        foreach ($content as $item) {
            DynamicContent::updateOrCreate(
                ['content_key' => $item['content_key']],
                $item
            );
        }
    }

    /**
     * Seed app settings
     */
    private function seedAppSettings(): void
    {
        $settings = [
            // App Configuration
            [
                'setting_key' => 'app_name',
                'setting_name' => 'Application Name',
                'description' => 'The name of the application',
                'setting_type' => 'string',
                'setting_value' => 'ONESHOT',
                'default_value' => 'ONESHOT',
                'category' => 'app',
                'is_public' => true,
                'is_editable' => true,
                'sort_order' => 1,
            ],
            [
                'setting_key' => 'app_version',
                'setting_name' => 'Application Version',
                'description' => 'Current application version',
                'setting_type' => 'string',
                'setting_value' => '2.1.0',
                'default_value' => '1.0.0',
                'category' => 'app',
                'is_public' => true,
                'is_editable' => true,
                'sort_order' => 2,
            ],
            [
                'setting_key' => 'maintenance_mode',
                'setting_name' => 'Maintenance Mode',
                'description' => 'Enable maintenance mode to disable app access',
                'setting_type' => 'boolean',
                'setting_value' => '0',
                'default_value' => '0',
                'category' => 'app',
                'is_public' => true,
                'is_editable' => true,
                'sort_order' => 3,
            ],
            [
                'setting_key' => 'registration_enabled',
                'setting_name' => 'User Registration',
                'description' => 'Allow new user registrations',
                'setting_type' => 'boolean',
                'setting_value' => '1',
                'default_value' => '1',
                'category' => 'app',
                'is_public' => true,
                'is_editable' => true,
                'sort_order' => 4,
            ],

            // Feature Toggles
            [
                'setting_key' => 'wallet_enabled',
                'setting_name' => 'Wallet System',
                'description' => 'Enable wallet functionality',
                'setting_type' => 'boolean',
                'setting_value' => '1',
                'default_value' => '1',
                'category' => 'features',
                'is_public' => true,
                'is_editable' => true,
                'sort_order' => 1,
            ],
            [
                'setting_key' => 'challenges_enabled',
                'setting_name' => 'Challenge System',
                'description' => 'Enable PvP challenges',
                'setting_type' => 'boolean',
                'setting_value' => '1',
                'default_value' => '1',
                'category' => 'features',
                'is_public' => true,
                'is_editable' => true,
                'sort_order' => 2,
            ],
            [
                'setting_key' => 'tournaments_enabled',
                'setting_name' => 'Tournament System',
                'description' => 'Enable tournament functionality',
                'setting_type' => 'boolean',
                'setting_value' => '1',
                'default_value' => '1',
                'category' => 'features',
                'is_public' => true,
                'is_editable' => true,
                'sort_order' => 3,
            ],
            [
                'setting_key' => 'crews_enabled',
                'setting_name' => 'Crew System',
                'description' => 'Enable crew functionality',
                'setting_type' => 'boolean',
                'setting_value' => '1',
                'default_value' => '1',
                'category' => 'features',
                'is_public' => true,
                'is_editable' => true,
                'sort_order' => 4,
            ],

            // UI Settings
            [
                'setting_key' => 'theme_primary_color',
                'setting_name' => 'Primary Color',
                'description' => 'Primary theme color',
                'setting_type' => 'color',
                'setting_value' => '#00FF66',
                'default_value' => '#00FF66',
                'category' => 'ui',
                'is_public' => true,
                'is_editable' => true,
                'sort_order' => 1,
            ],
            [
                'setting_key' => 'theme_background_color',
                'setting_name' => 'Background Color',
                'description' => 'Main background color',
                'setting_type' => 'color',
                'setting_value' => '#0A0A0B',
                'default_value' => '#0A0A0B',
                'category' => 'ui',
                'is_public' => true,
                'is_editable' => true,
                'sort_order' => 2,
            ],
            [
                'setting_key' => 'theme_card_color',
                'setting_name' => 'Card Background Color',
                'description' => 'Card background color',
                'setting_type' => 'color',
                'setting_value' => '#121214',
                'default_value' => '#121214',
                'category' => 'ui',
                'is_public' => true,
                'is_editable' => true,
                'sort_order' => 3,
            ],

            // Security Settings
            [
                'setting_key' => 'max_login_attempts',
                'setting_name' => 'Max Login Attempts',
                'description' => 'Maximum login attempts before lockout',
                'setting_type' => 'number',
                'setting_value' => '3',
                'default_value' => '3',
                'category' => 'security',
                'is_public' => false,
                'is_editable' => true,
                'sort_order' => 1,
            ],
            [
                'setting_key' => 'session_timeout_hours',
                'setting_name' => 'Session Timeout',
                'description' => 'Session timeout in hours',
                'setting_type' => 'number',
                'setting_value' => '24',
                'default_value' => '24',
                'category' => 'security',
                'is_public' => false,
                'is_editable' => true,
                'sort_order' => 2,
            ],
            [
                'setting_key' => 'otp_expiry_minutes',
                'setting_name' => 'OTP Expiry',
                'description' => 'OTP expiry time in minutes',
                'setting_type' => 'number',
                'setting_value' => '5',
                'default_value' => '5',
                'category' => 'security',
                'is_public' => false,
                'is_editable' => true,
                'sort_order' => 3,
            ],

            // Payment Settings
            [
                'setting_key' => 'payment_providers',
                'setting_name' => 'Payment Providers',
                'description' => 'Available payment providers',
                'setting_type' => 'json',
                'setting_value' => '["paystack", "flutterwave", "monnify"]',
                'default_value' => '["paystack", "flutterwave", "monnify"]',
                'category' => 'payment',
                'is_public' => true,
                'is_editable' => true,
                'sort_order' => 1,
            ],
            [
                'setting_key' => 'min_topup_amount',
                'setting_name' => 'Minimum Top-up Amount',
                'description' => 'Minimum amount for wallet top-up',
                'setting_type' => 'number',
                'setting_value' => '100',
                'default_value' => '100',
                'category' => 'payment',
                'is_public' => true,
                'is_editable' => true,
                'sort_order' => 2,
            ],
            [
                'setting_key' => 'max_topup_amount',
                'setting_name' => 'Maximum Top-up Amount',
                'description' => 'Maximum amount for wallet top-up',
                'setting_type' => 'number',
                'setting_value' => '100000',
                'default_value' => '100000',
                'category' => 'payment',
                'is_public' => true,
                'is_editable' => true,
                'sort_order' => 3,
            ],

            // Gaming Settings
            [
                'setting_key' => 'min_challenge_stake',
                'setting_name' => 'Minimum Challenge Stake',
                'description' => 'Minimum stake amount for challenges',
                'setting_type' => 'number',
                'setting_value' => '50',
                'default_value' => '50',
                'category' => 'gaming',
                'is_public' => true,
                'is_editable' => true,
                'sort_order' => 1,
            ],
            [
                'setting_key' => 'max_challenge_stake',
                'setting_name' => 'Maximum Challenge Stake',
                'description' => 'Maximum stake amount for challenges',
                'setting_type' => 'number',
                'setting_value' => '50000',
                'default_value' => '50000',
                'category' => 'gaming',
                'is_public' => true,
                'is_editable' => true,
                'sort_order' => 2,
            ],
            [
                'setting_key' => 'challenge_timeout_hours',
                'setting_name' => 'Challenge Timeout',
                'description' => 'Challenge timeout in hours',
                'setting_type' => 'number',
                'setting_value' => '24',
                'default_value' => '24',
                'category' => 'gaming',
                'is_public' => false,
                'is_editable' => true,
                'sort_order' => 3,
            ],
        ];

        foreach ($settings as $setting) {
            AppSetting::updateOrCreate(
                ['setting_key' => $setting['setting_key']],
                $setting
            );
        }
    }
}
