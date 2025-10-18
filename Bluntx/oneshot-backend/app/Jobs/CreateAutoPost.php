<?php

namespace App\Jobs;

use App\Models\User;
use App\Models\FeedPost;
use App\Models\AutoPostingSettings;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;
use Illuminate\Support\Facades\Log;

class CreateAutoPost implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    protected User $user;
    protected string $type;
    protected array $content;
    protected array $metadata;
    protected AutoPostingSettings $settings;

    /**
     * Create a new job instance.
     */
    public function __construct(
        User $user,
        string $type,
        array $content,
        array $metadata,
        AutoPostingSettings $settings
    ) {
        $this->user = $user;
        $this->type = $type;
        $this->content = $content;
        $this->metadata = $metadata;
        $this->settings = $settings;
    }

    /**
     * Execute the job.
     */
    public function handle(): void
    {
        try {
            // Create the feed post
            $post = FeedPost::create([
                'user_id' => $this->user->id,
                'type' => $this->type,
                'content' => $this->content,
                'metadata' => $this->metadata,
                'is_public' => $this->settings->auto_post_privacy === 'public',
                'is_friends_only' => $this->settings->auto_post_privacy === 'friends',
                'is_crew_only' => $this->settings->auto_post_privacy === 'crew',
                'is_auto_post' => true,
                'status' => FeedPost::STATUS_PUBLISHED,
                'published_at' => now()
            ]);

            Log::info('Auto-post created successfully', [
                'user_id' => $this->user->id,
                'post_id' => $post->id,
                'post_type' => $this->type
            ]);

            // Send notification if enabled
            if ($this->settings->notify_on_auto_post) {
                $this->user->notify(new \App\Notifications\AutoPostCreated($post));
            }

        } catch (\Exception $e) {
            Log::error('Failed to create auto-post', [
                'user_id' => $this->user->id,
                'post_type' => $this->type,
                'error' => $e->getMessage()
            ]);

            throw $e;
        }
    }

    /**
     * Handle a job failure.
     */
    public function failed(\Throwable $exception): void
    {
        Log::error('Auto-post job failed', [
            'user_id' => $this->user->id,
            'post_type' => $this->type,
            'error' => $exception->getMessage()
        ]);
    }
}
