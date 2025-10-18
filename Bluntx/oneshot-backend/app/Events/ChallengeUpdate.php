<?php

namespace App\Events;

use Illuminate\Broadcasting\Channel;
use Illuminate\Broadcasting\InteractsWithSockets;
use Illuminate\Broadcasting\PresenceChannel;
use Illuminate\Broadcasting\PrivateChannel;
use Illuminate\Contracts\Broadcasting\ShouldBroadcast;
use Illuminate\Foundation\Events\Dispatchable;
use Illuminate\Queue\SerializesModels;

class ChallengeUpdate implements ShouldBroadcast
{
    use Dispatchable, InteractsWithSockets, SerializesModels;

    public $challenge;

    /**
     * Create a new event instance.
     */
    public function __construct($challenge)
    {
        $this->challenge = $challenge;
    }

    /**
     * Get the channels the event should broadcast on.
     */
    public function broadcastOn(): array
    {
        return [
            new PrivateChannel('user.' . $this->challenge->challenger_id),
            new PrivateChannel('user.' . $this->challenge->challenged_id),
            new Channel('challenges')
        ];
    }

    /**
     * The event's broadcast name.
     */
    public function broadcastAs(): string
    {
        return 'challenge.updated';
    }

    /**
     * Get the data to broadcast.
     */
    public function broadcastWith(): array
    {
        return [
            'id' => $this->challenge->id,
            'challenger_id' => $this->challenge->challenger_id,
            'challenged_id' => $this->challenge->challenged_id,
            'challenger_nickname' => $this->challenge->challenger_nickname,
            'challenged_nickname' => $this->challenge->challenged_nickname,
            'amount' => $this->challenge->amount,
            'status' => $this->challenge->status,
            'game_type' => $this->challenge->game_type,
            'venue_id' => $this->challenge->venue_id,
            'scheduled_time' => $this->challenge->scheduled_time,
            'created_at' => $this->challenge->created_at,
            'updated_at' => $this->challenge->updated_at,
            'timestamp' => now()->toISOString()
        ];
    }
}
