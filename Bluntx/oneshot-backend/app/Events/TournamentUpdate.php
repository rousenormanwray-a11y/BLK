<?php

namespace App\Events;

use Illuminate\Broadcasting\Channel;
use Illuminate\Broadcasting\InteractsWithSockets;
use Illuminate\Broadcasting\PresenceChannel;
use Illuminate\Broadcasting\PrivateChannel;
use Illuminate\Contracts\Broadcasting\ShouldBroadcast;
use Illuminate\Foundation\Events\Dispatchable;
use Illuminate\Queue\SerializesModels;

class TournamentUpdate implements ShouldBroadcast
{
    use Dispatchable, InteractsWithSockets, SerializesModels;

    public $tournament;

    /**
     * Create a new event instance.
     */
    public function __construct($tournament)
    {
        $this->tournament = $tournament;
    }

    /**
     * Get the channels the event should broadcast on.
     */
    public function broadcastOn(): array
    {
        return [
            new Channel('tournament.' . $this->tournament->id),
            new Channel('tournaments')
        ];
    }

    /**
     * The event's broadcast name.
     */
    public function broadcastAs(): string
    {
        return 'tournament.updated';
    }

    /**
     * Get the data to broadcast.
     */
    public function broadcastWith(): array
    {
        return [
            'id' => $this->tournament->id,
            'name' => $this->tournament->name,
            'description' => $this->tournament->description,
            'organizer_id' => $this->tournament->organizer_id,
            'organizer_nickname' => $this->tournament->organizer_nickname,
            'venue_id' => $this->tournament->venue_id,
            'entry_fee' => $this->tournament->entry_fee,
            'prize_pool' => $this->tournament->prize_pool,
            'max_participants' => $this->tournament->max_participants,
            'status' => $this->tournament->status,
            'start_time' => $this->tournament->start_time,
            'end_time' => $this->tournament->end_time,
            'created_at' => $this->tournament->created_at,
            'updated_at' => $this->tournament->updated_at,
            'timestamp' => now()->toISOString()
        ];
    }
}
