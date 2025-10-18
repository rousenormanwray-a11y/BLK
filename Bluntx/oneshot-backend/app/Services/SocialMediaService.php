<?php

namespace App\Services;

use App\Models\User;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Cache;

class SocialMediaService
{
    protected array $platformConfigs;

    public function __construct()
    {
        $this->platformConfigs = [
            'whatsapp' => [
                'api_url' => 'https://api.whatsapp.com/send',
                'web_url' => 'https://wa.me',
                'enabled' => config('services.whatsapp.enabled', true)
            ],
            'facebook' => [
                'api_url' => 'https://graph.facebook.com/v18.0',
                'enabled' => config('services.facebook.enabled', true),
                'app_id' => config('services.facebook.app_id'),
                'app_secret' => config('services.facebook.app_secret')
            ],
            'twitter' => [
                'api_url' => 'https://api.twitter.com/2',
                'enabled' => config('services.twitter.enabled', true),
                'api_key' => config('services.twitter.api_key'),
                'api_secret' => config('services.twitter.api_secret'),
                'access_token' => config('services.twitter.access_token'),
                'access_token_secret' => config('services.twitter.access_token_secret')
            ],
            'instagram' => [
                'api_url' => 'https://graph.instagram.com',
                'enabled' => config('services.instagram.enabled', true),
                'app_id' => config('services.instagram.app_id'),
                'app_secret' => config('services.instagram.app_secret')
            ],
            'tiktok' => [
                'api_url' => 'https://open-api.tiktok.com',
                'enabled' => config('services.tiktok.enabled', true),
                'client_key' => config('services.tiktok.client_key'),
                'client_secret' => config('services.tiktok.client_secret')
            ]
        ];
    }

    /**
     * Share to WhatsApp
     */
    public function shareToWhatsApp(string $message, ?string $mediaUrl, User $user): array
    {
        try {
            $config = $this->platformConfigs['whatsapp'];
            
            if (!$config['enabled']) {
                return ['success' => false, 'message' => 'WhatsApp sharing is disabled'];
            }

            // Create WhatsApp share URL
            $shareUrl = $this->createWhatsAppShareUrl($message, $mediaUrl);
            
            // Log the share attempt
            Log::info('WhatsApp share created', [
                'user_id' => $user->id,
                'share_url' => $shareUrl,
                'has_media' => !is_null($mediaUrl)
            ]);

            return [
                'success' => true,
                'message' => 'WhatsApp share URL created',
                'share_url' => $shareUrl,
                'platform' => 'whatsapp'
            ];

        } catch (\Exception $e) {
            Log::error('WhatsApp share failed', [
                'user_id' => $user->id,
                'error' => $e->getMessage()
            ]);

            return ['success' => false, 'message' => 'Failed to create WhatsApp share'];
        }
    }

    /**
     * Share to Facebook
     */
    public function shareToFacebook(string $message, ?string $mediaUrl, User $user): array
    {
        try {
            $config = $this->platformConfigs['facebook'];
            
            if (!$config['enabled'] || !$config['app_id']) {
                return ['success' => false, 'message' => 'Facebook sharing is disabled or not configured'];
            }

            // Get user's Facebook access token
            $accessToken = $this->getUserFacebookToken($user);
            
            if (!$accessToken) {
                return ['success' => false, 'message' => 'Facebook account not connected'];
            }

            // Prepare post data
            $postData = [
                'message' => $message,
                'access_token' => $accessToken
            ];

            if ($mediaUrl) {
                $postData['link'] = $mediaUrl;
            }

            // Post to Facebook
            $response = Http::post("{$config['api_url']}/me/feed", $postData);

            if ($response->successful()) {
                $postId = $response->json('id');
                
                Log::info('Facebook post created', [
                    'user_id' => $user->id,
                    'post_id' => $postId,
                    'has_media' => !is_null($mediaUrl)
                ]);

                return [
                    'success' => true,
                    'message' => 'Posted to Facebook successfully',
                    'post_id' => $postId,
                    'platform' => 'facebook'
                ];
            } else {
                throw new \Exception($response->json('error.message', 'Facebook API error'));
            }

        } catch (\Exception $e) {
            Log::error('Facebook share failed', [
                'user_id' => $user->id,
                'error' => $e->getMessage()
            ]);

            return ['success' => false, 'message' => 'Failed to post to Facebook: ' . $e->getMessage()];
        }
    }

    /**
     * Share to Twitter
     */
    public function shareToTwitter(string $message, ?string $mediaUrl, User $user): array
    {
        try {
            $config = $this->platformConfigs['twitter'];
            
            if (!$config['enabled'] || !$config['api_key']) {
                return ['success' => false, 'message' => 'Twitter sharing is disabled or not configured'];
            }

            // Get user's Twitter access token
            $accessToken = $this->getUserTwitterToken($user);
            
            if (!$accessToken) {
                return ['success' => false, 'message' => 'Twitter account not connected'];
            }

            // Truncate message if too long
            $tweetText = $this->truncateTweet($message, $mediaUrl);

            // Prepare tweet data
            $tweetData = [
                'text' => $tweetText
            ];

            // Upload media if provided
            if ($mediaUrl) {
                $mediaId = $this->uploadTwitterMedia($mediaUrl, $accessToken);
                if ($mediaId) {
                    $tweetData['media'] = ['media_ids' => [$mediaId]];
                }
            }

            // Post tweet
            $response = Http::withToken($accessToken)
                ->post("{$config['api_url']}/tweets", $tweetData);

            if ($response->successful()) {
                $tweetId = $response->json('data.id');
                
                Log::info('Twitter tweet posted', [
                    'user_id' => $user->id,
                    'tweet_id' => $tweetId,
                    'has_media' => !is_null($mediaUrl)
                ]);

                return [
                    'success' => true,
                    'message' => 'Tweet posted successfully',
                    'tweet_id' => $tweetId,
                    'platform' => 'twitter'
                ];
            } else {
                throw new \Exception($response->json('detail', 'Twitter API error'));
            }

        } catch (\Exception $e) {
            Log::error('Twitter share failed', [
                'user_id' => $user->id,
                'error' => $e->getMessage()
            ]);

            return ['success' => false, 'message' => 'Failed to post to Twitter: ' . $e->getMessage()];
        }
    }

    /**
     * Share to Instagram
     */
    public function shareToInstagram(string $message, ?string $mediaUrl, User $user): array
    {
        try {
            $config = $this->platformConfigs['instagram'];
            
            if (!$config['enabled'] || !$config['app_id']) {
                return ['success' => false, 'message' => 'Instagram sharing is disabled or not configured'];
            }

            // Get user's Instagram access token
            $accessToken = $this->getUserInstagramToken($user);
            
            if (!$accessToken) {
                return ['success' => false, 'message' => 'Instagram account not connected'];
            }

            if (!$mediaUrl) {
                return ['success' => false, 'message' => 'Instagram requires media to be shared'];
            }

            // Create Instagram media container
            $containerData = [
                'image_url' => $mediaUrl,
                'caption' => $message,
                'access_token' => $accessToken
            ];

            $containerResponse = Http::post("{$config['api_url']}/me/media", $containerData);

            if (!$containerResponse->successful()) {
                throw new \Exception($containerResponse->json('error.message', 'Instagram API error'));
            }

            $containerId = $containerResponse->json('id');

            // Publish the media
            $publishData = [
                'creation_id' => $containerId,
                'access_token' => $accessToken
            ];

            $publishResponse = Http::post("{$config['api_url']}/me/media_publish", $publishData);

            if ($publishResponse->successful()) {
                $mediaId = $publishResponse->json('id');
                
                Log::info('Instagram post created', [
                    'user_id' => $user->id,
                    'media_id' => $mediaId
                ]);

                return [
                    'success' => true,
                    'message' => 'Posted to Instagram successfully',
                    'media_id' => $mediaId,
                    'platform' => 'instagram'
                ];
            } else {
                throw new \Exception($publishResponse->json('error.message', 'Instagram publish error'));
            }

        } catch (\Exception $e) {
            Log::error('Instagram share failed', [
                'user_id' => $user->id,
                'error' => $e->getMessage()
            ]);

            return ['success' => false, 'message' => 'Failed to post to Instagram: ' . $e->getMessage()];
        }
    }

    /**
     * Share to TikTok
     */
    public function shareToTikTok(string $message, ?string $mediaUrl, User $user): array
    {
        try {
            $config = $this->platformConfigs['tiktok'];
            
            if (!$config['enabled'] || !$config['client_key']) {
                return ['success' => false, 'message' => 'TikTok sharing is disabled or not configured'];
            }

            // Get user's TikTok access token
            $accessToken = $this->getUserTikTokToken($user);
            
            if (!$accessToken) {
                return ['success' => false, 'message' => 'TikTok account not connected'];
            }

            if (!$mediaUrl) {
                return ['success' => false, 'message' => 'TikTok requires video media to be shared'];
            }

            // Create TikTok video post
            $postData = [
                'post_info' => [
                    'title' => $message,
                    'description' => $message,
                    'privacy_level' => 'PUBLIC_TO_EVERYONE',
                    'disable_duet' => false,
                    'disable_comment' => false,
                    'disable_stitch' => false,
                    'video_url' => $mediaUrl
                ]
            ];

            $response = Http::withToken($accessToken)
                ->post("{$config['api_url']}/video/publish/", $postData);

            if ($response->successful()) {
                $videoId = $response->json('data.video_id');
                
                Log::info('TikTok video posted', [
                    'user_id' => $user->id,
                    'video_id' => $videoId
                ]);

                return [
                    'success' => true,
                    'message' => 'Posted to TikTok successfully',
                    'video_id' => $videoId,
                    'platform' => 'tiktok'
                ];
            } else {
                throw new \Exception($response->json('error.message', 'TikTok API error'));
            }

        } catch (\Exception $e) {
            Log::error('TikTok share failed', [
                'user_id' => $user->id,
                'error' => $e->getMessage()
            ]);

            return ['success' => false, 'message' => 'Failed to post to TikTok: ' . $e->getMessage()];
        }
    }

    /**
     * Create WhatsApp share URL
     */
    private function createWhatsAppShareUrl(string $message, ?string $mediaUrl): string
    {
        $text = urlencode($message);
        
        if ($mediaUrl) {
            $text .= ' ' . $mediaUrl;
        }
        
        return "https://wa.me/?text={$text}";
    }

    /**
     * Truncate tweet text to fit Twitter's character limit
     */
    private function truncateTweet(string $message, ?string $mediaUrl): string
    {
        $maxLength = 280;
        $urlLength = $mediaUrl ? 23 : 0; // Twitter counts URLs as 23 characters
        $availableLength = $maxLength - $urlLength - 1; // -1 for space
        
        if (strlen($message) <= $availableLength) {
            return $message;
        }
        
        return substr($message, 0, $availableLength - 3) . '...';
    }

    /**
     * Upload media to Twitter
     */
    private function uploadTwitterMedia(string $mediaUrl, string $accessToken): ?string
    {
        try {
            // Download media content
            $mediaContent = Http::get($mediaUrl)->body();
            
            // Upload to Twitter
            $response = Http::withToken($accessToken)
                ->attach('media', $mediaContent)
                ->post('https://upload.twitter.com/1.1/media/upload.json');
            
            if ($response->successful()) {
                return $response->json('media_id_string');
            }
            
            return null;
        } catch (\Exception $e) {
            Log::error('Twitter media upload failed', ['error' => $e->getMessage()]);
            return null;
        }
    }

    /**
     * Get user's Facebook access token
     */
    private function getUserFacebookToken(User $user): ?string
    {
        return Cache::remember("facebook_token_{$user->id}", 3600, function () use ($user) {
            return $user->socialAccounts()
                ->where('provider', 'facebook')
                ->first()
                ?->access_token;
        });
    }

    /**
     * Get user's Twitter access token
     */
    private function getUserTwitterToken(User $user): ?string
    {
        return Cache::remember("twitter_token_{$user->id}", 3600, function () use ($user) {
            return $user->socialAccounts()
                ->where('provider', 'twitter')
                ->first()
                ?->access_token;
        });
    }

    /**
     * Get user's Instagram access token
     */
    private function getUserInstagramToken(User $user): ?string
    {
        return Cache::remember("instagram_token_{$user->id}", 3600, function () use ($user) {
            return $user->socialAccounts()
                ->where('provider', 'instagram')
                ->first()
                ?->access_token;
        });
    }

    /**
     * Get user's TikTok access token
     */
    private function getUserTikTokToken(User $user): ?string
    {
        return Cache::remember("tiktok_token_{$user->id}", 3600, function () use ($user) {
            return $user->socialAccounts()
                ->where('provider', 'tiktok')
                ->first()
                ?->access_token;
        });
    }

    /**
     * Get sharing statistics for a user
     */
    public function getSharingStats(User $user): array
    {
        return [
            'total_shares' => $user->feedPosts()->where('type', 'win')->count(),
            'platform_stats' => [
                'oneshot' => $user->feedPosts()->where('type', 'win')->count(),
                'whatsapp' => $this->getPlatformShareCount($user, 'whatsapp'),
                'facebook' => $this->getPlatformShareCount($user, 'facebook'),
                'twitter' => $this->getPlatformShareCount($user, 'twitter'),
                'instagram' => $this->getPlatformShareCount($user, 'instagram'),
                'tiktok' => $this->getPlatformShareCount($user, 'tiktok')
            ],
            'most_shared_content' => $user->feedPosts()
                ->where('type', 'win')
                ->orderBy('shares_count', 'desc')
                ->first(),
            'average_engagement' => $user->feedPosts()
                ->where('type', 'win')
                ->avg('likes_count')
        ];
    }

    /**
     * Get share count for a specific platform
     */
    private function getPlatformShareCount(User $user, string $platform): int
    {
        return $user->feedPosts()
            ->where('type', 'win')
            ->whereJsonContains('metadata->shared_platforms', $platform)
            ->count();
    }
}
