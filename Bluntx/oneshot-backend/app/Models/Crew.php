<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Crew extends Model
{
    use HasFactory;

    protected $fillable = [
        'name',
        'description',
        'max_members',
        'owner_id',
        'is_private',
        'status',
    ];

    protected $casts = [
        'is_private' => 'boolean',
    ];

    public function owner()
    {
        return $this->belongsTo(User::class, 'owner_id');
    }

    public function members()
    {
        return $this->hasMany(CrewMember::class);
    }

    public function challenges()
    {
        return $this->hasMany(Challenge::class, 'crew_id');
    }

    public function invitations()
    {
        return $this->hasMany(CrewInvitation::class);
    }

    public function competitions()
    {
        return $this->hasMany(CrewCompetition::class);
    }

    public function activeCompetitions()
    {
        return $this->competitions()->whereIn('status', ['voting', 'confirmed', 'ongoing']);
    }

    public function tournaments()
    {
        return $this->hasMany(CrewTournament::class, 'organizing_crew_id');
    }

    public function tournamentParticipations()
    {
        return $this->hasMany(CrewTournamentParticipant::class);
    }

    public function activeTournaments()
    {
        return $this->tournaments()->whereIn('status', ['voting', 'confirmed', 'ongoing']);
    }

    public function canInviteMembers(): bool
    {
        return $this->members()->count() < $this->max_members;
    }

    public function sponsorships()
    {
        return $this->hasMany(CrewSponsorship::class);
    }
}
